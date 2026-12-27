/*
 * Converted from Sweet Home 3D JS 7.5.2's FurnitureCatalogListPanel.js on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * A panel that displays <code>catalog</code> furniture in a list. Which pieces a search keeps and what a tooltip says is <code>CatalogListModel</code>'s.
 * @author Emmanuel Puybaret
 * @author Renaud Pawlak
 */
class FurnitureCatalogListPanel {
    private readonly container: HTMLElement;
    private readonly controller: FurnitureCatalogController;
    private readonly preferences: UserPreferences;
    private readonly catalog: FurnitureCatalog;
    /** The element of the page that holds the labels, the separators and the pieces. */
    private readonly list: HTMLElement;
    private readonly tabs: readonly CatalogListModel.Tab[];
    /** The bar of the tabs, <code>null</code> when the host asks for none. */
    private readonly tabBar: HTMLElement | null;
    private readonly tabButtons: HTMLButtonElement[] = [];
    /** What the user typed and chose in each tab. */
    private readonly tabFilters: FurnitureCatalogListPanel.TabFilter[] = [];
    private tab = 0;
    /** <code>true</code> once the user or a selection opened a tab: until then the first one that has a piece is open. */
    private tabChosen = false;
    private readonly toolTipDiv: HTMLElement;
    private readonly filteringDiv: HTMLElement;
    private readonly categorySelector: HTMLSelectElement;
    private readonly searchInput: HTMLInputElement;
    private readonly noCategoryOption: HTMLOptionElement;
    private readonly selectionListener: SelectionListener;
    private readonly languageChangeListener: () => void;
    /** What the list holds, in its order. */
    private entries: FurnitureCatalogListPanel.Entry[] = [];
    /** The piece the pointer is over, <code>undefined</code> when it is not in the panel. */
    private currentFurnitureContainer: FurnitureCatalogListPanel.PieceEntry | undefined;
    private showTooltipTimeout: number | undefined;
    private hideTooltipTimeout: number | undefined;
    private changingSelection = false;
    private scrollPending = false;
    /** <code>true</code> from a change of the catalogue to the next rebuild of the list, which waits for the end of the change. */
    private resetPending = false;

    /**
     * @param containerId the id of the element of the page that holds the list
     * @param catalog the furniture catalogue
     * @param preferences the user preferences
     * @param controller the controller of the catalogue's selection
     * @param tabs the tabs that share the pieces out, none by default
     */
    public constructor(containerId: string, catalog: FurnitureCatalog, preferences: UserPreferences, controller: FurnitureCatalogController,
                       tabs: readonly CatalogListModel.Tab[] = []) {
        const container = document.getElementById(containerId);
        if (container == null) {
            throw new TypeError("Cannot read properties of null (the page has no element \"" + containerId + "\")");
        }
        const list = container.querySelector<HTMLElement>(".furniture-catalog-list");
        if (list == null) {
            throw new TypeError("Cannot read properties of undefined (the element \"" + containerId + "\" has no list)");
        }
        this.container = container;
        this.list = list;
        this.controller = controller;
        this.preferences = preferences;
        this.catalog = catalog;
        this.tabs = tabs;

        this.toolTipDiv = Dom.element("div", { className: "furniture-tooltip" });
        this.toolTipDiv.style.display = "none";
        this.toolTipDiv.style.position = "absolute";
        document.body.appendChild(this.toolTipDiv);

        // Filtering
        this.filteringDiv = Dom.element("div", { id: "furniture-filter" });
        this.container.insertBefore(this.filteringDiv, this.list);
        this.categorySelector = Dom.element("select", { id: "furniture-category-select" });
        this.searchInput = Dom.element("input", { type: "text", id: "furniture-search-field" });
        this.noCategoryOption = document.createElement("option");
        this.setNoCategoryText();
        this.categorySelector.appendChild(this.noCategoryOption);
        for (const category of catalog.getCategories()) {
            this.categorySelector.appendChild(this.createCategoryOption(CatalogListModel.optionTextOf(category)));
        }
        this.tabBar = this.createTabBar();
        const filterChangeHandler = (): void => {
            if (this.tabs.length > 0) {
                const index = this.categorySelector.selectedIndex;
                this.tabFilters[this.tab] = { search: this.searchInput.value, category: index > 0 ? this.shownCategories()[index - 1] : null };
            }
            this.filterCatalog(this.categorySelector.selectedIndex, this.searchInput.value);
        };
        this.categorySelector.addEventListener("change", filterChangeHandler);
        this.categorySelector.addEventListener("mousemove", (ev: MouseEvent): void => {
            this.hideTooltip();
            ev.stopPropagation();
        });
        this.filteringDiv.appendChild(this.categorySelector);
        this.setSearchPlaceholder();
        this.searchInput.addEventListener("input", filterChangeHandler);
        this.searchInput.addEventListener("mousemove", (ev: MouseEvent): void => {
            this.hideTooltip();
            ev.stopPropagation();
        });
        this.list.addEventListener("click", (ev: MouseEvent): void => {
            if (!CatalogListModel.containsInclusive(this.searchInput.getBoundingClientRect(), ev.clientX, ev.clientY)) {
                this.searchInput.blur();
            }
        });
        this.searchInput.addEventListener("focusin", (): void => {
            this.searchInput.classList.remove("partly-expanded");
            if (!this.searchInput.classList.contains("expanded")) {
                this.searchInput.classList.add("expanded");
                setTimeout((): void => {
                    if (this.searchInput.value != "") {
                        this.searchInput.select();
                    }
                    if (document.body.scrollTop == 0) {
                        // Device did not scroll automatically, so we have to force it to show the search field
                        window.scrollTo(0, this.container.getBoundingClientRect().top);
                    }
                }, 100);
            }
        });
        this.searchInput.addEventListener("focusout", (): void => {
            if (this.searchInput.classList.contains("expanded")) {
                this.searchInput.classList.remove("expanded");
                if (this.searchInput.value.trim() != "") {
                    this.searchInput.classList.add("partly-expanded");
                }
            }
        });
        this.searchInput.addEventListener("keydown", (ev: KeyboardEvent): void => {
            if (ev.keyCode == 27) {
                // the base went on with the event it made here, so the key itself kept going up the page on Escape (item 131)
                this.searchInput.value = "";
                this.searchInput.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
            } else {
                ev.stopPropagation();
            }
        });
        this.filteringDiv.appendChild(this.searchInput);

        // Create catalog
        this.resetFurnitureCatalog();
        // The controller selects pieces too (after an import or a modification): the list shows its selection
        this.selectionListener = {
            selectionChanged: (): void => {
                // A selection the list itself makes (a click) is already visible: only the controller's own selections scroll, as Java's listener is off while the list changes it
                if (!this.changingSelection) {
                    this.showSelectedFurniture(true);
                }
            }
        };
        controller.addSelectionListener(this.selectionListener);

        this.addTooltipListeners();

        this.languageChangeListener = (): void => {
            this.setSearchPlaceholder();
            this.setNoCategoryText();
        };
        preferences.addPropertyChangeListener("LANGUAGE", this.languageChangeListener);
        catalog.addFurnitureListener((ev: CollectionEvent<CatalogPieceOfFurniture>): void => this.furnitureChanged(ev));
    }

    /**
     * Returns the HTML element used to view this component at screen.
     */
    public getHTMLElement(): HTMLElement {
        return this.container;
    }

    /** Puts the tabs before the filter, if there are any. */
    private createTabBar(): HTMLElement | null {
        if (this.tabs.length === 0) {
            return null;
        }
        const tabBar = Dom.element("div", { className: "furniture-tabs" });
        tabBar.setAttribute("role", "tablist");
        this.tabs.forEach((tab: CatalogListModel.Tab, index: number): void => {
            const button = Dom.element("button", { type: "button", className: "furniture-tab" }, [tab.label]);
            button.setAttribute("role", "tab");
            button.addEventListener("click", (): void => {
                this.tabChosen = true;
                this.showTab(index);
            });
            tabBar.appendChild(button);
            this.tabButtons.push(button);
            this.tabFilters.push({ search: "", category: null });
        });
        tabBar.addEventListener("mousemove", (ev: MouseEvent): void => {
            this.hideTooltip();
            ev.stopPropagation();
        });
        this.container.insertBefore(tabBar, this.filteringDiv);
        return tabBar;
    }

    /** Returns the categories the selector offers, in its order: with tabs, those of the open one. */
    private shownCategories(): FurnitureCategory[] {
        const categories = this.catalog.getCategories();
        return this.tabs.length === 0 ? categories : CatalogListModel.categoriesOfTab(categories, this.tabs, this.tab);
    }

    /** Opens the tab <code>tab</code> with the category and the search it had; a category that left the catalogue since is no longer chosen. */
    private showTab(tab: number): void {
        this.tab = tab;
        this.tabButtons.forEach((button: HTMLButtonElement, index: number): void => button.setAttribute("aria-selected", String(index === tab)));
        const categories = this.shownCategories();
        Dom.clear(this.categorySelector);
        this.categorySelector.appendChild(this.noCategoryOption);
        for (const category of categories) {
            this.categorySelector.appendChild(this.createCategoryOption(CatalogListModel.optionTextOf(category)));
        }
        const filter = this.tabFilters[tab];
        this.categorySelector.selectedIndex = filter.category == null ? 0 : categories.indexOf(filter.category) + 1;
        this.searchInput.value = filter.search;
        this.filterCatalog(this.categorySelector.selectedIndex, filter.search);
    }

    /** After a change of the catalogue: a tab without a piece cannot be chosen, and the open one shows what it has now. */
    private updateTabs(): void {
        const categories = this.catalog.getCategories();
        const filled = this.tabs.map((tab: CatalogListModel.Tab, index: number): boolean => CatalogListModel.categoriesOfTab(categories, this.tabs, index).length > 0);
        this.tabButtons.forEach((button: HTMLButtonElement, index: number): void => {
            button.disabled = !filled[index];
        });
        this.showTab(this.tabChosen && filled[this.tab] ? this.tab : Math.max(0, filled.indexOf(true)));
    }

    private setSearchPlaceholder(): void {
        this.searchInput.placeholder = ResourceAction.getLocalizedLabelText(this.preferences, "FurnitureCatalogListPanel", "searchLabel.text").replace(":", "");
    }

    private setNoCategoryText(): void {
        const noCategory = this.preferences.getLocalizedString("FurnitureCatalogListPanel", "categoryFilterComboBox.noCategory");
        this.noCategoryOption.value = noCategory;
        this.noCategoryOption.text = noCategory;
    }

    private createCategoryOption(name: string): HTMLOptionElement {
        const option = document.createElement("option");
        option.value = name;
        option.text = name;
        return option;
    }

    /**
     * Shows and hides the tooltip of the piece under the pointer: a second after the pointer stops on a piece, for 3 seconds.
     */
    private addTooltipListeners(): void {
        let shownContainer: FurnitureCatalogListPanel.PieceEntry | undefined;
        window.addEventListener("mousemove", (ev: MouseEvent): void => {
            if (CatalogListModel.contains(this.container.getBoundingClientRect(), ev.clientX, ev.clientY)) {
                if (this.toolTipDiv.style.display == "none") {
                    if (this.showTooltipTimeout !== undefined) {
                        clearTimeout(this.showTooltipTimeout);
                    }
                    this.showTooltipTimeout = setTimeout((): void => {
                        const current = this.currentFurnitureContainer;
                        if (current !== undefined) {
                            shownContainer = current;
                            this.showTooltip(current, ev);
                            if (this.hideTooltipTimeout === undefined) {
                                this.hideTooltipTimeout = setTimeout((): void => this.hideTooltip(), 3000);
                            }
                        }
                    }, 1000);
                } else {
                    // the tooltip is shown, so the pointer was over a piece: the base asked for the tooltip of none when it was not
                    const current = this.currentFurnitureContainer;
                    if (current !== undefined && shownContainer !== current) {
                        shownContainer = current;
                        this.showTooltip(current, ev);
                    }
                    if (this.hideTooltipTimeout !== undefined) {
                        clearTimeout(this.hideTooltipTimeout);
                    }
                    this.hideTooltipTimeout = setTimeout((): void => this.hideTooltip(), 3000);
                }
            } else {
                this.currentFurnitureContainer = undefined;
                this.hideTooltip();
            }
        });
        this.list.addEventListener("mouseleave", (): void => this.hideTooltip());
    }

    /**
     * Updates the category selector for a piece added to or deleted from the catalogue, and rebuilds the list when the change is over.
     */
    private furnitureChanged(ev: CollectionEvent<CatalogPieceOfFurniture>): void {
        const category = CatalogListModel.categoryOf(ev.getItem());
        const options = this.categorySelector.options;
        const values: string[] = [];
        for (let i = 0; i < options.length; i++) {
            values.push(options[i].value);
        }
        if (this.tabs.length > 0) {
            // the rebuild below makes the selector of the open tab again
        } else if (this.catalog.getCategories().indexOf(category) === -1) {
            const index = CatalogListModel.optionToRemove(values, category.getName());
            if (index >= 0) {
                this.categorySelector.removeChild(options[index]);
            }
        } else if (ev.getType() === CollectionEvent.Type.ADD) {
            const insertIndex = CatalogListModel.categoryOptionIndex(values, category.getName());
            if (insertIndex >= 0) {
                const categoryOption = this.createCategoryOption(CatalogListModel.optionTextOf(category));
                if (insertIndex === options.length) {
                    this.categorySelector.appendChild(categoryOption);
                } else {
                    this.categorySelector.insertBefore(categoryOption, options[insertIndex]);
                }
            }
        }

        if (!this.resetPending) {
            this.resetPending = true;
            setTimeout((): void => {
                this.resetFurnitureCatalog();
                this.resetPending = false;
            }, 0);
        }
    }

    /**
     * Shows the pieces of the chosen category that the search keeps, and the labels and separators of the categories that have one.
     */
    private filterCatalog(categoryIndex: number, search: string): void {
        // First hide all elements (an element of the list has no inline display until it is hidden, so showing it again clears it: the base saved the value it found, always that one)
        for (const entry of this.entries) {
            entry.element.style.display = "none";
        }

        // Show all elements that are not filtered out
        for (const match of CatalogListModel.visible(this.shownCategories(), categoryIndex, search, this.tabs, this.tab)) {
            for (const entry of this.entries) {
                if (entry.category === match.category && CatalogListModel.showsEntry(match, entry.kind === "piece" ? entry.piece : undefined)) {
                    entry.element.style.display = "";
                }
            }
        }
    }

    private clearFurnitureCatalog(): void {
        for (const entry of this.entries) {
            this.list.removeChild(entry.element);
        }
        this.entries = [];
    }

    private resetFurnitureCatalog(): void {
        this.clearFurnitureCatalog();

        const categories = this.catalog.getCategories();
        for (let i = 0; i < categories.length; i++) {
            const category = categories[i];
            const categoryLabel = Dom.element("div", { className: "furniture-category-label" });
            categoryLabel.textContent = CatalogListModel.labelTextOf(category);
            this.list.appendChild(categoryLabel);
            this.entries.push({ kind: "label", element: categoryLabel, category });

            for (const piece of category.getFurniture()) {
                const pieceLabel = Dom.element("div", { className: "furniture-label" });
                pieceLabel.textContent = piece.getName();
                const pieceContainer = Dom.element("div", { className: "furniture" }, [pieceLabel]);
                this.list.appendChild(pieceContainer);
                const entry: FurnitureCatalogListPanel.PieceEntry = { kind: "piece", element: pieceContainer, category, piece };
                this.createPieceOfFurniturePanel(entry);
                this.entries.push(entry);
            }

            if (i < categories.length - 1) {
                const categorySeparator = Dom.element("div", { className: "furniture-category-separator" });
                this.list.appendChild(categorySeparator);
                this.entries.push({ kind: "separator", element: categorySeparator, category });
            }
        }
        if (this.tabs.length > 0) {
            this.updateTabs();
        }
        // A selection made before this rebuild (an import adds its piece, then selects it) had no container to scroll to
        this.showSelectedFurniture(this.scrollPending);
        this.scrollPending = false;
    }

    /**
     * Marks the containers of the pieces the controller has selected (and clears the others).
     * @param scroll <code>true</code> to scroll the first selected piece into view
     */
    private showSelectedFurniture(scroll: boolean): void {
        const selectedFurniture = this.controller.getSelectedFurniture();
        let firstSelected: FurnitureCatalogListPanel.PieceEntry | null = null;
        for (const entry of this.entries) {
            if (entry.kind === "piece") {
                const selected = selectedFurniture.indexOf(entry.piece) !== -1;
                entry.element.classList.toggle("selected", selected);
                if (selected && firstSelected == null) {
                    firstSelected = entry;
                }
            }
        }
        if (scroll) {
            if (firstSelected != null) {
                const tab = CatalogListModel.tabOf(firstSelected.piece, this.tabs);
                if (tab !== this.tab) {
                    this.tabChosen = true;
                    this.showTab(tab);
                }
                firstSelected.element.scrollIntoView({ block: "nearest" });
            } else if (selectedFurniture.length > 0) {
                // The piece is not in the list yet: the rebuild that follows scrolls to it
                this.scrollPending = true;
            }
        }
    }

    /**
     * Gives the controller the selection the user made in the list, which must not scroll it.
     */
    private setSelectedFurnitureFromList(selectedFurniture: CatalogPieceOfFurniture[]): void {
        this.changingSelection = true;
        try {
            this.controller.setSelectedFurniture(selectedFurniture);
        } finally {
            this.changingSelection = false;
        }
    }

    /**
     * Marks <code>entry</code> as the only selected piece of the list.
     */
    private markSelected(entry: FurnitureCatalogListPanel.PieceEntry): void {
        for (const other of this.entries) {
            other.element.classList.remove("selected");
        }
        entry.element.classList.add("selected");
    }

    private createPieceOfFurniturePanel(entry: FurnitureCatalogListPanel.PieceEntry): void {
        const pieceContainer = entry.element;
        const piece = entry.piece;

        pieceContainer.addEventListener("mousemove", (): void => {
            this.currentFurnitureContainer = entry;
        });
        pieceContainer.addEventListener("mousedown", (ev: MouseEvent): void => {
            if (ev.button === 0) {
                this.markSelected(entry);
                this.setSelectedFurnitureFromList([piece]);
                this.hideTooltip();
            }
        });

        // Check the touch ended within the container bounds
        const touchEnded = (clientX: number, clientY: number): void => {
            if (CatalogListModel.contains(pieceContainer.getBoundingClientRect(), clientX, clientY)) {
                this.markSelected(entry);
                this.container.focus();
                this.setSelectedFurnitureFromList([piece]);
            }
        };
        if (OperatingSystem.isInternetExplorerOrLegacyEdge() && window.PointerEvent) {
            pieceContainer.addEventListener("pointerup", (ev: PointerEvent): void => {
                if (ev.pointerType != "mouse") {
                    touchEnded(ev.clientX, ev.clientY);
                    ev.preventDefault();
                }
            });
            pieceContainer.addEventListener("pointerdown", (ev: PointerEvent): void => {
                if (ev.pointerType != "mouse") {
                    ev.preventDefault();
                }
            });
            pieceContainer.addEventListener("mousedown", (ev: MouseEvent): void => ev.preventDefault());
        } else {
            pieceContainer.addEventListener("touchend", (ev: TouchEvent): void => {
                if (ev.touches.length === 0 && ev.changedTouches.length === 1) {
                    touchEnded(ev.changedTouches[0].clientX, ev.changedTouches[0].clientY);
                }
            });
        }

        TextureManager.getInstance().loadTexture(PanelText.urlContentOf(piece.getIcon()), {
            textureUpdated: (image: TextureManager.TextureImage): void => {
                image.classList.add("furniture-icon");
                pieceContainer.appendChild(image);
            },
            textureError: (error: unknown): void => {
                console.log("Image cannot be loaded", error);
            }
        });
    }

    private showTooltip(entry: FurnitureCatalogListPanel.PieceEntry, ev: MouseEvent): void {
        const pieceIcon = entry.element.querySelector<HTMLImageElement>("img.furniture-icon");
        if (pieceIcon != null) {
            this.toolTipDiv.style.left = (ev.clientX + 10) + "px";
            this.toolTipDiv.style.top = (ev.clientY + 10) + "px";
            this.toolTipDiv.style.display = "block";
            Dom.clear(this.toolTipDiv);
            const tipElement = this.createCatalogItemTooltipText(entry.piece);
            this.toolTipDiv.appendChild(tipElement);
            const icon = tipElement.querySelector("img");
            if (icon != null) {
                icon.src = pieceIcon.src;
            }
            const position = CatalogListModel.tooltipPosition(ev.clientX, ev.clientY, this.toolTipDiv.getBoundingClientRect(),
                { width: window.innerWidth, height: window.innerHeight });
            this.toolTipDiv.style.left = position.left + "px";
            this.toolTipDiv.style.top = position.top + "px";
        } else {
            this.hideTooltip();
        }
    }

    private hideTooltip(): void {
        if (this.hideTooltipTimeout !== undefined) {
            clearTimeout(this.hideTooltipTimeout);
            this.hideTooltipTimeout = undefined;
        }
        if (this.showTooltipTimeout !== undefined) {
            clearTimeout(this.showTooltipTimeout);
            this.showTooltipTimeout = undefined;
        }
        if (this.toolTipDiv.style.display != "none") {
            this.toolTipDiv.style.display = "none";
        }
    }

    /**
     * Returns the tooltip of <code>piece</code>. The name, the category and the creator are text of the user: elements and text nodes, never HTML.
     */
    private createCatalogItemTooltipText(piece: CatalogPieceOfFurniture): HTMLElement {
        const lines = CatalogListModel.tooltipLines(piece, this.preferences);
        const tipElement = document.createElement("center");
        const appendText = (text: string): void => {
            tipElement.appendChild(document.createTextNode(text));
        };
        const appendBold = (text: string): void => {
            tipElement.appendChild(Dom.element("b", {}, [text]));
        };
        appendText("- ");
        appendBold(CatalogListModel.optionTextOf(CatalogListModel.categoryOf(piece)));
        appendText(" -");
        tipElement.appendChild(document.createElement("br"));
        appendBold(PanelText.textOf(piece.getName()));
        for (const line of lines) {
            tipElement.appendChild(document.createElement("br"));
            appendText(line);
        }
        tipElement.appendChild(document.createElement("br"));
        const tipIcon = document.createElement("img");
        tipIcon.setAttribute("height", "100px");
        tipElement.appendChild(tipIcon);
        return tipElement;
    }

    /**
     * Removes components added to this panel and their listeners.
     */
    public dispose(): void {
        this.controller.removeSelectionListener(this.selectionListener);
        this.preferences.removePropertyChangeListener("LANGUAGE", this.languageChangeListener);
        this.clearFurnitureCatalog();
        if (this.tabBar != null) {
            this.container.removeChild(this.tabBar);
        }
        this.container.removeChild(this.filteringDiv);
        this.container.ownerDocument.body.removeChild(this.toolTipDiv);
    }
}

namespace FurnitureCatalogListPanel {
    /** What the list holds: the label of a category, a piece, or the separator after a category; and the category it belongs to. */
    export interface LabelEntry {
        readonly kind: "label" | "separator";
        readonly element: HTMLElement;
        readonly category: FurnitureCategory;
    }

    export interface PieceEntry {
        readonly kind: "piece";
        readonly element: HTMLElement;
        readonly category: FurnitureCategory;
        readonly piece: CatalogPieceOfFurniture;
    }

    /** The search and the category of a tab, <code>null</code> for all of them. */
    export interface TabFilter {
        readonly search: string;
        readonly category: FurnitureCategory | null;
    }

    export type Entry = LabelEntry | PieceEntry;
}
