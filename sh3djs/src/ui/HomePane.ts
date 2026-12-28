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
 * The view of a home: its tool bar, its menus, its keys and the places of its four panes.
 */
class HomePane implements HomeView {
    public static readonly __class: string = "HomePane";
    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.HomeView", "com.eteks.sweethome3d.viewcontroller.View"];

    private static readonly PLAN_VIEWPORT_X: string = "com.eteks.sweethome3d.SweetHome3D.PlanViewportX";
    private static readonly PLAN_VIEWPORT_Y: string = "com.eteks.sweethome3d.SweetHome3D.PlanViewportY";

    private readonly preferences: UserPreferences;
    private readonly controller: HomeController;
    private readonly container: HTMLElement;
    private readonly views: HomeViews;
    private readonly clipboard: HomeClipboard = new HomeClipboard();
    private readonly actions: HomeActions;
    private readonly dialogs: HomeDialogs;
    private readonly toolBar: HomeToolBar;
    private readonly menuBar: HomeMenuBar;
    private readonly popupMenus: JSPopupMenu[];
    private readonly makeApplicationMenu: (menuButton: HTMLElement) => JSPopupMenu;
    /** The one menu of a touch screen; a computer can become one after the page was opened, and it's made then. */
    private applicationMenu: JSPopupMenu | null = null;
    private readonly layout: HomeLayout;
    private readonly dragAndDrop: CatalogDragAndDrop;
    private readonly levelSelector: HomeLevelSelector | null;
    private readonly stopListeningToMenuMode: () => void;

    public constructor(containerId: string, home: Home, preferences: UserPreferences, controller: HomeController) {
        this.preferences = preferences;
        this.controller = controller;
        this.container = Dom.byId(containerId);
        this.views = new HomeViews(controller);
        this.dialogs = new HomeDialogs(home, preferences, controller);
        this.dragAndDrop = new CatalogDragAndDrop(home, preferences, controller, this.views);
        this.actions = new HomeActions(home, preferences, controller, this.clipboard, this.views.view3D, (): void => this.showApplicationMenu());
        this.container.addEventListener("focusin", this.focusChanged);
        this.toolBar = new HomeToolBar(home, preferences, this.actions);
        const menus = new HomeMenus(home, preferences, controller, this.actions);
        this.makeApplicationMenu = (menuButton): JSPopupMenu => new JSPopupMenu(this.preferences, menuButton, (builder: JSPopupMenu.Builder): void =>
            menus.buildApplicationMenu(builder, this.toolBar.getFileTypes(), window.getComputedStyle(this.views.furniture.getHTMLElement()).display !== "none"));
        if (this.toolBar.menuButton != null && this.toolBar.isMenuUsed()) {
            this.applicationMenu = this.makeApplicationMenu(this.toolBar.menuButton);
            this.popupMenus = [];
        } else {
            this.popupMenus = this.createPopupMenus(menus);
        }

        // The menu bar before the splitters: they are measured in the geometry the mode gives the panes
        this.menuBar = new HomeMenuBar(preferences, menus);
        if (MenuMode.getMenuMode() === "modern") {
            this.menuBar.show();
        }
        this.layout = new HomeLayout(home, controller, this.container, this.views, this.toolBar.getElement(), this.menuBar);
        this.stopListeningToMenuMode = MenuMode.onMenuModeChange((mode: MenuMode.Mode): void => {
            if (mode === "modern" ? this.menuBar.show() : this.menuBar.hide()) {
                this.layout.changed();
            }
        });
        document.addEventListener("keydown", this.keyPressed, false);
        window.addEventListener("keydown", this.saveKeyPressed, true);
        this.restoreScroll(home);
        const selector = document.getElementById("level-selector");
        this.levelSelector = selector instanceof HTMLSelectElement ? new HomeLevelSelector(home, controller.getPlanController(), selector) : null;
        // The plan has the focus first
        setTimeout((): void => this.views.plan.getHTMLElement().focus());
    }

    public dispose(): void {
        this.setTransferEnabled(false);
        this.views.dispose();
        for (const menu of this.applicationMenu == null ? this.popupMenus : [this.applicationMenu].concat(this.popupMenus)) {
            menu.dispose();
            document.body.removeChild(menu.getHTMLElement());
        }
        if (this.levelSelector != null) {
            this.levelSelector.dispose();
        }
        document.removeEventListener("keydown", this.keyPressed);
        window.removeEventListener("keydown", this.saveKeyPressed, true);
        this.stopListeningToMenuMode();
        this.menuBar.hide();
        this.layout.dispose();
        this.toolBar.dispose();
        this.container.removeEventListener("focusin", this.focusChanged);
        this.actions.dispose();
    }

    public getHTMLElement(): HTMLElement {
        return this.container;
    }

    public getActionMap(): { [name: string]: HomeAction | undefined } {
        return this.actions.getActionMap();
    }

    /** Returns the action of <code>type</code>, or null when this page has none. */
    public getAction(type: HomeActions.Type): HomeAction | null {
        return this.actions.find(type);
    }

    /** The right-click menus of the four views. */
    private createPopupMenus(menus: HomeMenus): JSPopupMenu[] {
        return [
            new JSPopupMenu(this.preferences, this.views.catalog.getHTMLElement(), (builder: JSPopupMenu.Builder): void => menus.buildCatalogMenu(builder)),
            new JSPopupMenu(this.preferences, this.views.furniture.getHTMLElement(), (builder: JSPopupMenu.Builder): void => menus.buildFurnitureMenu(builder)),
            new JSPopupMenu(this.preferences, this.views.plan.getHTMLElement(), (builder: JSPopupMenu.Builder): void => menus.buildPlanMenu(builder)),
            new JSPopupMenu(this.preferences, this.views.view3D.getHTMLElement(), (builder: JSPopupMenu.Builder): void => menus.buildView3DMenu(builder))
        ];
    }

    /** Opens the menu of a touch screen over its button. */
    private showApplicationMenu(): void {
        const menuButton = this.toolBar.menuButton;
        if (menuButton != null && this.toolBar.isMenuUsed()) {
            if (this.applicationMenu == null) {
                this.applicationMenu = this.makeApplicationMenu(menuButton);
            }
            const rect = menuButton.getBoundingClientRect();
            this.applicationMenu.show(menuButton, rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
    }

    /** Only the plan and the 3D view count as focused, to keep the choice of actions simple. */
    private readonly focusChanged = (ev: FocusEvent): void => {
        for (const view of [this.views.plan, this.views.view3D]) {
            if (ev.target instanceof Element && JSComponent.isElementContained(ev.target, view.getHTMLElement())) {
                this.controller.focusedViewChanged(view);
                return;
            }
        }
    };

    /** The key of the action Save saves wherever the focus is, and is never the browser's, which would save the page: it is taken before all others. */
    private readonly saveKeyPressed = (ev: KeyboardEvent): void => {
        const save = this.actions.get(HomeView.ActionType.SAVE);
        if (KeyStrokes.getKeyStrokeForEvent(ev) !== save.getValue(AbstractAction.ACCELERATOR_KEY)) {
            return;
        }
        ev.preventDefault();
        ev.stopPropagation();
        if (save.isEnabled() && !ev.repeat && !JSDialog.hasKeys() && JSDialog.getTopMostDialog() == null) {
            save.actionPerformed();
        }
    };

    private readonly keyPressed = (ev: KeyboardEvent): void => {
        const menu = JSPopupMenu.current;
        if (JSDialog.hasKeys() || JSDialog.getTopMostDialog() != null || menu != null && ev.target instanceof Node && menu.getHTMLElement().contains(ev.target)) {
            // A key pressed in a dialog or in an open menu is theirs: Delete or Ctrl+Z there must not reach the plan
            return;
        }
        const keyStroke = KeyStrokes.getKeyStrokeForEvent(ev);
        const action = this.actions.findByKeyStroke(keyStroke);
        if (action != null) {
            action.actionPerformed();
            ev.stopPropagation();
        } else if (keyStroke === "ESCAPE" && this.dragAndDrop.escape()) {
            ev.stopPropagation();
        }
    };

    /** The home remembers the part of the plan that was shown. */
    private restoreScroll(home: Home): void {
        const scrollPane = this.views.plan.scrollPane;
        const x = home.getNumericProperty(HomePane.PLAN_VIEWPORT_X);
        const y = home.getNumericProperty(HomePane.PLAN_VIEWPORT_Y);
        if (x != null && y != null) {
            scrollPane.scrollLeft = x | 0;
            scrollPane.scrollTop = y | 0;
        }
        scrollPane.addEventListener("scroll", (): void => {
            this.controller.setHomeProperty(HomePane.PLAN_VIEWPORT_X, scrollPane.scrollLeft.toString());
            this.controller.setHomeProperty(HomePane.PLAN_VIEWPORT_Y, scrollPane.scrollTop.toString());
        });
    }

    public setEnabled(actionType: HomeView.ActionType, enabled: boolean): void {
        this.setActionEnabled(HomeView.ActionType[actionType], enabled);
    }

    public setActionEnabled(actionKey: string, enabled: boolean): void {
        const action = this.actions.getActionMap()[actionKey];
        if (action !== undefined) {
            action.setEnabled(enabled);
        }
    }

    public setUndoRedoName(undoText: string | null, redoText: string | null): void {
        this.setName(HomeView.ActionType.UNDO, undoText == null ? null : undoText.replace(/^Undo/, this.preferences.getLocalizedString("AbstractUndoableEdit", "undo.textAndMnemonic")));
        this.setName(HomeView.ActionType.REDO, redoText == null ? null : redoText.replace(/^Redo/, this.preferences.getLocalizedString("AbstractUndoableEdit", "redo.textAndMnemonic")));
    }

    private setName(actionType: HomeView.ActionType, name: string | null): void {
        const action = this.actions.get(actionType);
        const text = name == null ? action.getText(AbstractAction.DEFAULT) : name;
        action.putValue(AbstractAction.NAME, text);
        action.putValue(AbstractAction.SHORT_DESCRIPTION, text);
    }

    public setTransferEnabled(enabled: boolean): void {
        this.dragAndDrop.setEnabled(enabled);
    }

    public isClipboardEmpty(): boolean {
        return this.clipboard.isEmpty();
    }

    public getClipboardItems(): Selectable[] | null {
        return this.clipboard.getItems();
    }

    public confirmSave(homeName: string | null, saveHome: (save: boolean) => void = (): void => {}): HomeView.SaveAnswer {
        this.dialogs.confirmSave(homeName, saveHome);
        return HomeView.SaveAnswer.CANCEL;
    }

    public showError(message: string): void {
        this.dialogs.showMessage(message, true);
    }

    public showMessage(message: string): void {
        this.dialogs.showMessage(message, false);
    }

    public showAboutDialog(): void {
        this.dialogs.showAbout();
    }

    /** The dialog stores the point of view itself, once it is answered. */
    public showStoreCameraDialog(cameraName: string): string | null {
        this.dialogs.storeCamera(cameraName);
        return null;
    }

    /** The dialog deletes the points of view itself, once it is answered. */
    public showDeletedCamerasDialog(): Camera[] | null {
        this.dialogs.deleteCameras();
        return null;
    }

    public invokeLater(runnable: () => void): void {
        setTimeout(runnable);
    }

    // What the desktop application asks and this page does elsewhere or not at all

    public detachView(): void {}

    public attachView(): void {}

    public showOpenDialog(): string | null {
        return null;
    }

    public confirmOpenDamagedHome(): HomeView.OpenDamagedHomeAnswer {
        return HomeView.OpenDamagedHomeAnswer.REPLACE_DAMAGED_ITEMS;
    }

    public showNewHomeFromExampleDialog(): string | null {
        return null;
    }

    public showImportLanguageLibraryDialog(): string | null {
        return null;
    }

    public confirmReplaceLanguageLibrary(): boolean {
        return true;
    }

    public showImportFurnitureLibraryDialog(): string | null {
        return null;
    }

    public confirmReplaceFurnitureLibrary(): boolean {
        return true;
    }

    public showImportTexturesLibraryDialog(): string | null {
        return null;
    }

    public confirmReplaceTexturesLibrary(): boolean {
        return true;
    }

    public confirmReplacePlugin(): boolean {
        return true;
    }

    public showSaveDialog(): string | null {
        return null;
    }

    public confirmSaveNewerHome(): boolean {
        return true;
    }

    public confirmDeleteCatalogSelection(): boolean {
        return true;
    }

    public confirmExit(): boolean {
        return true;
    }

    public showActionTipMessage(): boolean {
        return false;
    }

    public showUpdatesMessage(): boolean {
        return false;
    }

    public showPrintDialog(): (() => void) | null {
        return null;
    }

    public showPrintToPDFDialog(): string | null {
        return null;
    }

    public printToPDF(): void {}

    public showExportToCSVDialog(): string | null {
        return null;
    }

    public exportToCSV(): void {}

    public showExportToSVGDialog(): string | null {
        return null;
    }

    public exportToSVG(): void {}

    public showExportToOBJDialog(): string | null {
        return null;
    }

    public exportToOBJ(): void {}
}
