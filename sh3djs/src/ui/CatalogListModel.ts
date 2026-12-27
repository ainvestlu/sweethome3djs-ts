/*
 * CatalogListModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's furniture catalogue list decides with no DOM (the page-code wave, plan 6, Task 14, ruling P6-B): which pieces a
 * category and a search keep, which categories show their label, the lines of a piece's tooltip, where the tooltip is put in the window, where a new category goes in the
 * category selector and what a point inside a rectangle is. The decisions are those of the base FurnitureCatalogListPanel.js (`git show
 * 78d70cf7:sh3djs/src/FurnitureCatalogListPanel.js`, cited FCL:<line>).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>FurnitureCatalogListPanel</code>.
 */
namespace CatalogListModel {
    /** The characters a search replaces with a space (FCL:64): those a regular expression reads as syntax. */
    const SEARCH_SYNTAX = /[.*+?^${}()|[\]\\]/g;

    /** A rectangle in the page's coordinates, as <code>getBoundingClientRect</code> gives it. */
    export interface Bounds {
        readonly left: number;
        readonly top: number;
        readonly width: number;
        readonly height: number;
    }

    /** The category of a piece of a catalogue; its name may be <code>null</code>, which the base showed as the text "null" in an option and a tooltip and as nothing in a label. */
    export interface Category {
        getName(): string | null;
    }

    /**
     * A tab of the catalogue, as the host asks for them (<code>BackendSettings.catalogTabs</code>): it holds the pieces whose catalogue id starts with <code>prefix</code>;
     * the one tab with a <code>null</code> prefix holds the pieces of no other tab. Not of the base.
     */
    export interface Tab {
        readonly label: string;
        readonly prefix: string | null;
    }

    /** A category of the selector with the pieces of it that a search keeps. */
    export interface Match {
        readonly category: FurnitureCategory;
        readonly pieces: CatalogPieceOfFurniture[];
        /** <code>true</code> when the category's label and the separator after it show: more than one category is shown (FCL:302-304). */
        readonly showLabel: boolean;
    }

    /**
     * Returns the text of the selector's option of <code>category</code>, and of its name in a tooltip: the name as the base wrote it into an option or a string, "null" for a
     * category with no name (FCL:240-241).
     */
    export function optionTextOf(category: Category): string {
        return String(category.getName());
    }

    /** Returns the text of the label of <code>category</code> in the list: nothing for a category with no name (<code>textContent</code> set to <code>null</code>, FCL:337). */
    export function labelTextOf(category: Category): string {
        return PanelText.textOf(category.getName());
    }

    /**
     * Returns the category of <code>piece</code>.
     * @throws TypeError if it has none (the base read its name)
     */
    export function categoryOf(piece: CatalogPieceOfFurniture): FurnitureCategory {
        const category = piece.getCategory();
        if (category == null) {
            throw new TypeError("Cannot read properties of null (reading 'getName')");
        }
        return category;
    }

    /**
     * Returns the pieces of <code>pieces</code> that belong to <code>category</code> (all of them when it is <code>null</code>) and that <code>search</code> keeps: a piece
     * whose name, category name, tags and creator, joined with "|" and without accents, hold every word of the search without accents, in any case (FCL:64-80). A search that
     * is empty once trimmed keeps every piece. The words are the text of the search with the characters of a regular expression's syntax replaced by a space, split at the
     * spaces: an empty word holds in every piece.
     * @throws TypeError if a piece has no category or no tags (the base's <code>piece.getCategory().getName()</code> and <code>piece.getTags().join</code>)
     */
    export function filter(pieces: CatalogPieceOfFurniture[], category: FurnitureCategory | null, search: string): CatalogPieceOfFurniture[] {
        const valueToSearch = CoreTools.removeAccents(search.trim()).replace(SEARCH_SYNTAX, " ");
        const words = valueToSearch.split(" ");
        return pieces.filter((piece: CatalogPieceOfFurniture): boolean =>
            (category == null || piece.getCategory() === category) && (valueToSearch == "" || holdsWords(piece, words)));
    }

    /** Returns the index in <code>tabs</code> of the tab that holds <code>piece</code>. */
    export function tabOf(piece: CatalogPieceOfFurniture, tabs: readonly Tab[]): number {
        if (tabs.length === 0) {
            return 0;
        }
        const id = piece.getId();
        let rest = 0;
        for (let i = 0; i < tabs.length; i++) {
            const prefix = tabs[i].prefix;
            if (prefix == null) {
                rest = i;
            } else if (id != null && id.indexOf(prefix) === 0) {
                return i;
            }
        }
        return rest;
    }

    /** Returns the categories of <code>categories</code> that have a piece in the tab <code>tab</code> of <code>tabs</code>. */
    export function categoriesOfTab(categories: FurnitureCategory[], tabs: readonly Tab[], tab: number): FurnitureCategory[] {
        return categories.filter((category: FurnitureCategory): boolean =>
            category.getFurniture().some((piece: CatalogPieceOfFurniture): boolean => tabOf(piece, tabs) === tab));
    }

    function holdsWords(piece: CatalogPieceOfFurniture, words: string[]): boolean {
        const pieceCategory = categoryOf(piece);
        const tags = piece.getTags();
        if (tags == null) {
            throw new TypeError("Cannot read properties of null (reading 'join')");
        }
        let descriptor = piece.getName() + "|" + pieceCategory.getName() + "|" + tags.join("|");
        const creator = piece.getCreator();
        if (creator != null) {
            descriptor += "|" + creator;
        }
        descriptor = CoreTools.removeAccents(descriptor);
        for (let i = 1; i < words.length; i++) {
            if (!RegExp(words[i], "i").test(descriptor)) {
                return false;
            }
        }
        return RegExp(words[0], "i").test(descriptor);
    }

    /**
     * Returns, for each category the selector's <code>categoryIndex</code> chooses (0 chooses all of them, <code>n</code> the <code>n</code>th) that keeps a piece for
     * <code>search</code>, its pieces; every category when the index is 0, one when not (FCL:291-299). With tabs, only the pieces of the tab <code>tab</code> count.
     * @throws TypeError if the index names no category (the base read the missing category's furniture)
     */
    export function visible(categories: FurnitureCategory[], categoryIndex: number, search: string, tabs: readonly Tab[] = [], tab: number = 0): Match[] {
        let chosen: FurnitureCategory[];
        if (categoryIndex === 0) {
            chosen = categories;
        } else {
            const category = categories[categoryIndex - 1];
            if (category === undefined) {
                throw new TypeError("Cannot read properties of undefined (reading 'getFurniture')");
            }
            chosen = [category];
        }
        const matches: Match[] = [];
        for (const category of chosen) {
            const pieces = filter(category.getFurniture(), category, search).filter((piece: CatalogPieceOfFurniture): boolean => tabOf(piece, tabs) === tab);
            if (pieces.length > 0) {
                matches.push({ category, pieces, showLabel: chosen.length > 1 });
            }
        }
        return matches;
    }

    /**
     * Returns the lines of the tooltip of <code>piece</code> that follow its category and its name: its dimensions, its model size in KB when it has one and its creator when it
     * has one (FCL:540-553, 571-577).
     */
    export function tooltipLines(piece: CatalogPieceOfFurniture, preferences: UserPreferences): string[] {
        const lines: string[] = [];
        const creator = piece.getCreator();
        let creatorLine: string | null = null;
        if (creator != null && creator.length > 0) {
            creatorLine = preferences.getLocalizedString("CatalogItemToolTip", "tooltipCreator", creator);
        }
        const format = preferences.getLengthUnit().getFormatWithUnit();
        lines.push(preferences.getLocalizedString("CatalogItemToolTip", "tooltipPieceOfFurnitureDimensions",
            format.format(piece.getWidth()), format.format(piece.getDepth()), format.format(piece.getHeight())));
        const modelSize = piece.getModelSize();
        if (modelSize != null && modelSize > 0) {
            lines.push(preferences.getLocalizedString("CatalogItemToolTip", "tooltipModelSize", Math.max(1, Math.round(modelSize / 1000))));
        }
        if (creatorLine != null) {
            lines.push(creatorLine);
        }
        return lines;
    }

    /**
     * Returns where the tooltip goes for a pointer at (<code>clientX</code>, <code>clientY</code>): 10 pixels right of and below it, then moved back into the window,
     * <code>bounds</code> being what it measures there and <code>size</code> the window's size (FCL:501-512). The second correction sets the left side from the vertical
     * position, as the base wrote it (FCL:506).
     */
    export function tooltipPosition(clientX: number, clientY: number, bounds: { x: number; y: number; width: number; height: number },
                                    size: { width: number; height: number }): { left: number; top: number } {
        let left = clientX + 10;
        let top = clientY + 10;
        if (bounds.x < 0) {
            left = clientX + 10 - bounds.x;
        }
        if (bounds.y < 0) {
            left = clientY + 10 - bounds.y;
        }
        if (bounds.x + Math.max(150, bounds.width) > size.width) {
            left = size.width - Math.max(150, bounds.width);
        }
        if (bounds.y + bounds.height > size.height) {
            top = size.height - bounds.height;
        }
        return { left, top };
    }

    /**
     * Returns where the option of a category named <code>name</code> goes in a selector whose options have the values <code>values</code>, the first one being the "no
     * category" option: -1 when an option has that value already, else the index of the first option from the second one whose value is after the name, or the number of
     * options (FCL:228-237).
     */
    export function categoryOptionIndex(values: string[], name: string | null): number {
        for (let i = 1; i < values.length; i++) {
            if (values[i] == name) {
                return -1;
            } else if (name != null && values[i] > name) {
                return i;
            }
        }
        return values.length;
    }

    /**
     * Returns the index of the option of a deleted category named <code>name</code>: the first option, the "no category" one included, with that value, or -1 (FCL:220-226).
     * A category with no name has none: the base compared the values with <code>null</code>.
     */
    export function optionToRemove(values: string[], name: string | null): number {
        for (let i = 0; i < values.length; i++) {
            if (values[i] == name) {
                return i;
            }
        }
        return -1;
    }

    /**
     * Returns whether a filter shows an element of the list for <code>match</code>, one category: its label and its separator (<code>entryPiece</code> is <code>undefined</code>)
     * when the label shows, a piece when the search kept it (FCL:291-299).
     */
    export function showsEntry(match: Match, entryPiece: CatalogPieceOfFurniture | undefined): boolean {
        if (entryPiece === undefined) {
            return match.showLabel;
        }
        return match.pieces.indexOf(entryPiece) !== -1;
    }

    /** Returns <code>true</code> if the point is in <code>bounds</code>, its right and bottom sides excluded (FCL:169-170, 441-442). */
    export function contains(bounds: Bounds, x: number, y: number): boolean {
        return x >= bounds.left && x < bounds.left + bounds.width && y >= bounds.top && y < bounds.top + bounds.height;
    }

    /** Returns <code>true</code> if the point is in <code>bounds</code>, its four sides included (FCL:112-113). */
    export function containsInclusive(bounds: Bounds & { right: number; bottom: number }, x: number, y: number): boolean {
        return x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
    }
}
