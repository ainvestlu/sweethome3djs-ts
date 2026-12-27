/*
 * ComboBoxModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's combo box decides with no DOM (the page-code wave, plan 6, Task 9, ruling P6-B): when two values are the same and
 * which value a requested one becomes. The decisions are those of the base toolkit.js (JSComboBox.areValuesEqual and setSelectedItem).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>JSComboBox</code>.
 */
namespace ComboBoxModel {
    /**
     * Returns <code>true</code> if <code>value1</code> and <code>value2</code> are equal. The values are compared by their JSON text, so two objects with the same content are
     * equal (a combo box holds numbers, texts and small records, such as a line's arrow style).
     */
    export function areEqual(value1: unknown, value2: unknown): boolean {
        return JSON.stringify(value1) === JSON.stringify(value2);
    }

    /**
     * Returns the value a combo box of <code>availableValues</code> selects when <code>requested</code> is asked: the available value equal to it, else <code>null</code>;
     * a combo box that is not <code>nullable</code> selects its first value instead of <code>null</code>.
     */
    export function select<V>(availableValues: V[], nullable: boolean, requested: V | null | undefined): V | null {
        let selected: V | null = null;
        for (const available of availableValues) {
            if (areEqual(requested, available)) {
                selected = available;
                break;
            }
        }
        if (selected == null && !nullable) {
            return availableValues[0];
        }
        return selected;
    }

    /**
     * Returns the top of a selection panel of <code>panelHeight</code> opened by a click at <code>pageY</code>: the click's, or the window's bottom edge minus the panel's height
     * when the panel would go below it.
     */
    export function panelTop(pageY: number, panelHeight: number, windowHeight: number): number {
        return pageY + panelHeight > windowHeight ? windowHeight - panelHeight : pageY;
    }
}
