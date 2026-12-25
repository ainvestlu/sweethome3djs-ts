/*
 * PopupMenuModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's popup menus decide with no DOM (the page-code wave, plan 6, Task 9, ruling P6-B): which separators stay, which item the
 * arrow keys reach, where a menu is placed, how a shortcut is written. The decisions are those of the base toolkit.js (JSPopupMenu and its Builder).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>JSPopupMenu</code>. The DOM half builds and reads the elements and does what these functions answer.
 */
namespace PopupMenuModel {
    /** What the logic needs to know of a menu entry: a separator, or an item that may be disabled. */
    export interface Item {
        readonly separator?: boolean;
        readonly disabled?: boolean;
    }

    /** A point, a size or a rectangle of the window, in pixels. */
    export interface Point {
        readonly x: number;
        readonly y: number;
    }

    export interface Size {
        readonly width: number;
        readonly height: number;
    }

    /** Where a menu is put: its top left corner, and the height at which a menu of the menu bar scrolls (null for no limit). */
    export interface Placement {
        readonly left: number;
        readonly top: number;
        readonly maxHeight: number | null;
    }

    /** The place a sub menu hangs from: the right edge and the top of its parent item. */
    export interface Anchor {
        readonly right: number;
        readonly top: number;
    }

    /**
     * Returns <code>true</code> if a separator may be added after <code>items</code>: a menu never starts with a separator and never has two in a row.
     */
    export function canAddSeparator(items: Item[]): boolean {
        return items.length > 0 && items[items.length - 1].separator !== true;
    }

    /**
     * Returns <code>items</code> without the separators that open the menu, that follow another separator or that close it (the base's builder adds no separator at the start or
     * after another, and a root menu drops a last one when it is shown).
     */
    export function visibleItems<T extends Item>(items: T[]): T[] {
        const visible: T[] = [];
        for (const item of items) {
            if (item.separator !== true || canAddSeparator(visible)) {
                visible.push(item);
            }
        }
        if (visible.length > 0 && visible[visible.length - 1].separator === true) {
            visible.pop();
        }
        return visible;
    }

    /**
     * Returns the index of the first item that is neither a separator nor disabled, starting after <code>index</code> and going by <code>step</code> (1 down, -1 up),
     * wrapping round the ends; -1 when there is none. <code>index</code> -1 with step 1 gives the first such item, and <code>items.length</code> with step -1 the last.
     */
    export function nextEnabled(items: Item[], index: number, step: 1 | -1): number {
        const count = items.length;
        let candidate = index;
        for (let tried = 0; tried < count; tried++) {
            candidate = wrap(count, candidate, step);
            if (items[candidate].separator !== true && items[candidate].disabled !== true) {
                return candidate;
            }
        }
        return -1;
    }

    /**
     * Returns the index <code>step</code> places from <code>index</code> in a list of <code>count</code> items, wrapping round the ends. This is how the menu bar's arrows move
     * between the items it shows, the disabled ones included (a disabled item takes the focus and does nothing).
     */
    export function wrap(count: number, index: number, step: 1 | -1): number {
        return (index + step + count) % count;
    }

    /**
     * Returns <code>"right"</code> when a sub menu of <code>menuSize</code> fits between its parent's right edge and the window's. Otherwise <code>"left"</code>, which is not a
     * flip to the parent's left side (the base never flips): the sub menu is clamped against the window's right edge, over its parent.
     */
    export function subMenuSide(anchor: Anchor, menuSize: Size, viewport: Size): "left" | "right" {
        return anchor.right + menuSize.width > viewport.width ? "left" : "right";
    }

    /**
     * Returns where a sub menu goes: on the right of its parent when there is room, else against the window's right edge (at 0 when wider than the window);
     * its top is its parent's, or the window's bottom edge, or 0 when it is higher than the window.
     */
    export function subMenuPosition(anchor: Anchor, menuSize: Size, viewport: Size): Point {
        let x = anchor.right;
        if (subMenuSide(anchor, menuSize, viewport) === "left") {
            x = menuSize.width > viewport.width ? 0 : viewport.width - menuSize.width;
        }
        let y = anchor.top;
        if (menuSize.height > viewport.height) {
            y = 0;
        } else if (anchor.top + menuSize.height > viewport.height) {
            y = viewport.height - menuSize.height;
        }
        return { x, y };
    }

    /**
     * Returns where a menu opened at <code>point</code> is put so that it stays in the window: 20 px from the right edge and 10 from the bottom one, at 0 when it is larger than the
     * window. A menu of the menu bar hangs under its button whatever its height: it scrolls (it never covers the bar) from at least 100 px.
     */
    export function menuPlacement(point: Point, menuSize: Size, viewport: Size, menuBar: boolean): Placement {
        let left = point.x;
        if (menuSize.width > viewport.width) {
            left = 0;
        } else if (left + menuSize.width + 20 > viewport.width) {
            left = Math.max(0, viewport.width - menuSize.width - 20);
        }
        let top = point.y;
        if (menuBar) {
            return { left, top, maxHeight: Math.max(100, viewport.height - top - 10) };
        }
        if (menuSize.height > viewport.height) {
            top = 0;
        } else if (top + menuSize.height + 10 > viewport.height) {
            top = viewport.height - menuSize.height - 10;
        }
        return { left, top, maxHeight: null };
    }

    /**
     * Returns the text of a key stroke of an action (<code>control Z</code>, <code>DELETE</code>) as a menu shows it (<code>Ctrl+Z</code>, <code>Delete</code>),
     * or null when the action has none.
     */
    export function formatShortcut(keyStroke: unknown): string | null {
        if (typeof keyStroke !== "string" || keyStroke.length === 0) {
            return null;
        }
        const modifierNames: { [word: string]: string } = { control: "Ctrl", ctrl: "Ctrl", meta: "\u2318", shift: "Shift", alt: "Alt" };
        return keyStroke.split(" ").map((word: string): string => {
            if (Object.prototype.hasOwnProperty.call(modifierNames, word)) {
                return modifierNames[word];
            }
            return word.length > 1
                ? word.charAt(0).toUpperCase() + word.substring(1).toLowerCase().replace(/_(.)/g, (match: string, letter: string): string => " " + letter.toUpperCase())
                : word.toUpperCase();
        }).join("+");
    }

    /** Returns the ARIA key shortcut of a shortcut as <code>formatShortcut</code> wrote it (<code>Ctrl+Z</code> is <code>Control+Z</code>, the command key is <code>Meta</code>). */
    export function ariaShortcut(shortcut: string): string {
        return shortcut.replace("Ctrl", "Control").replace("\u2318", "Meta");
    }
}
