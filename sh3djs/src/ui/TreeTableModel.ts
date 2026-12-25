/*
 * TreeTableModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's tree table decides with no DOM (the page-code wave, plan 6, Task 10, ruling P6-B): the list of rows a tree of
 * nodes makes, which of them show, how sibling nodes are sorted, which rows are selected or expanded, and the width of each column. The decisions are those of the base toolkit.js
 * (`git show 78d70cf7:sh3djs/src/toolkit.js`, JSTreeTable: generateTableRows :2467-2600, generateRowElement :2604, getColumnsWidthByName :2774).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>JSTreeTable</code>.
 */
namespace TreeTableModel {
    /**
     * A row of the table: a node of the tree with its place in it. <code>collapsed</code>, <code>hidden</code> and <code>selected</code> change while the table is used.
     */
    export interface Row<T> {
        readonly node: T;
        /** 0 for a root node, 1 for its children, and so on. */
        readonly depth: number;
        readonly hasChildren: boolean;
        readonly parent: Row<T> | null;
        /** <code>true</code> for a group whose children are not shown; always <code>false</code> for a row with no children. */
        collapsed: boolean;
        /** <code>true</code> if a group above this row is collapsed. */
        hidden: boolean;
        selected: boolean;
    }

    /** A column of the table: only what its width needs. */
    export interface ColumnWidth {
        readonly name: string;
        readonly defaultWidth?: string;
    }

    /** The width of a column that gives none. */
    const DEFAULT_COLUMN_WIDTH = "6rem";

    /**
     * Returns the rows of the tree whose roots are <code>roots</code> (already in the order to show), the children of a node being <code>children(node)</code>, one row per node
     * in the order a table shows them (a node, then its children). A group is expanded when <code>expanded(node)</code> and every group above it is: the others are collapsed, and
     * their children hidden. Hidden rows are in the list, as the table keeps them in its body with no display.
     */
    export function rows<T>(roots: T[], children: (node: T) => T[], expanded: (node: T) => boolean): Row<T>[] {
        const result: Row<T>[] = [];
        const add = (nodes: T[], depth: number, parent: Row<T> | null): void => {
            for (const node of nodes) {
                const childNodes = children(node);
                const hasChildren = childNodes.length > 0;
                const row: Row<T> = {
                    node,
                    depth,
                    hasChildren,
                    parent,
                    collapsed: false,
                    hidden: parent != null && parent.collapsed,
                    selected: false
                };
                row.collapsed = hasChildren && !(expanded(node) && (parent == null || !parent.collapsed));
                result.push(row);
                add(childNodes, depth + 1, row);
            }
        };
        add(roots, 0, null);
        return result;
    }

    /**
     * Returns a copy of <code>nodes</code> sorted by <code>compare</code>, or by the opposite order when <code>descending</code>. The sort is stable as Java's
     * <code>Collections.sort</code> (a merge sort that keeps equal elements in their order), also when descending (<code>Collections.reverseOrder(compare)</code> keeps them in
     * their order too: the order is not simply reversed).
     */
    export function sort<T>(nodes: T[], compare: (node1: T, node2: T) => number, descending: boolean): T[] {
        const entries = nodes.map((node: T, index: number): { node: T; index: number } => ({ node, index }));
        entries.sort((entry1: { node: T; index: number }, entry2: { node: T; index: number }): number => {
            const order = descending ? compare(entry2.node, entry1.node) : compare(entry1.node, entry2.node);
            return order !== 0 ? order : entry1.index - entry2.index;
        });
        return entries.map((entry: { node: T; index: number }): T => entry.node);
    }

    /**
     * Sorts <code>nodes</code> where they are, by <code>compare</code> (the order of <code>sort</code>): the array a node holds keeps the order of the last sort, so rows that
     * tie keep the order the previous sort gave them (the base sorted each group's children in place; it did not sort the roots, which it copied).
     */
    export function sortInPlace<T>(nodes: T[], compare: (node1: T, node2: T) => number, descending: boolean): void {
        const sorted = sort(nodes, compare, descending);
        for (let i = 0; i < sorted.length; i++) {
            nodes[i] = sorted[i];
        }
    }

    /**
     * Lays out the tree of <code>roots</code> as the table shows it: the rows with every group collapsed; then the indices of the rows of the expanded groups
     * (<code>expandedValues</code> looked up in those rows when given, else <code>expandedIndices</code> as they were); then, when those indices name rows, the rows again
     * with those groups expanded. Returns the rows, the indices and the nodes of the expanded groups (none when the indices name no row).
     */
    export function layout<T>(roots: T[], children: (node: T) => T[], valueOf: (node: T) => unknown, expandedValues: unknown[] | null | undefined,
                              expandedIndices: number[] | undefined): { rows: Row<T>[]; indices: number[] | undefined; expandedNodes: T[] } {
        let result = rows(roots, children, (): boolean => false);
        const indices = expandedValues != null ? indicesOf(result, expandedValues, valueOf) : expandedIndices;
        let expandedNodes: T[] = [];
        if (indices != null && indices.length > 0) {
            expandedNodes = nodesAt(result, indices);
            result = rows(roots, children, (node: T): boolean => expandedNodes.indexOf(node) > -1);
        }
        return { rows: result, indices, expandedNodes };
    }

    /** What opening the group above a hidden row changes: the group, its index in the rows, and the rows of its children. */
    export interface Reveal<T> {
        readonly group: Row<T>;
        readonly groupIndex: number;
        readonly childIndices: number[];
    }

    /**
     * Returns what showing the first row whose value is <code>value</code> needs: null when that row is not hidden (or no row has the value), else its parent group, the
     * group's row (the nearest one before it with the group's value, the group itself at the latest) and the rows after that one whose parent has the group's value.
     */
    export function reveal<T>(rows: Row<T>[], value: unknown, valueOf: (node: T) => unknown): Reveal<T> | null {
        for (let j = 0; j < rows.length; j++) {
            if (valueOf(rows[j].node) === value) {
                const group = rows[j].parent;
                if (!rows[j].hidden || group == null) {
                    return null;
                }
                // the group's row comes before its children, so the search ends at the latest at the group itself
                const groupValue = valueOf(group.node);
                let groupIndex = j - 1;
                while (valueOf(rows[groupIndex].node) !== groupValue) {
                    groupIndex--;
                }
                const childIndices: number[] = [];
                for (let k = groupIndex + 1; k < rows.length; k++) {
                    const parent = rows[k].parent;
                    if (parent != null && valueOf(parent.node) === groupValue) {
                        childIndices.push(k);
                    }
                }
                return { group, groupIndex, childIndices };
            }
        }
        return null;
    }

    /**
     * Returns <code>true</code> if a group above <code>row</code> is collapsed.
     */
    export function isInCollapsedGroup<T>(row: Row<T>): boolean {
        let parent = row.parent;
        while (parent != null) {
            if (parent.collapsed) {
                return true;
            }
            parent = parent.parent;
        }
        return false;
    }

    /**
     * Marks as selected the rows whose node <code>isSelected</code>, and the rows below a selected group (a row is after its parent in <code>rows</code>).
     */
    export function markSelected<T>(rows: Row<T>[], isSelected: (node: T) => boolean): void {
        for (const row of rows) {
            row.selected = (row.parent != null && row.parent.selected) || isSelected(row.node);
        }
    }

    /**
     * Returns the indices in <code>rows</code> of the rows whose value (<code>valueOf(node)</code>) is one of <code>values</code>.
     */
    export function indicesOf<T>(rows: Row<T>[], values: unknown[], valueOf: (node: T) => unknown): number[] {
        const indices: number[] = [];
        for (let i = 0; i < rows.length; i++) {
            if (values.indexOf(valueOf(rows[i].node)) > -1) {
                indices.push(i);
            }
        }
        return indices;
    }

    /**
     * Returns the nodes at <code>indices</code> in <code>rows</code>, an index with no row being skipped.
     */
    export function nodesAt<T>(rows: Row<T>[], indices: number[]): T[] {
        const nodes: T[] = [];
        for (const index of indices) {
            if (index >= 0 && index < rows.length) {
                nodes.push(rows[index].node);
            }
        }
        return nodes;
    }

    /**
     * Returns the width of each column by its name: its default width, or 6rem when it gives none (the base's <code>getColumnsWidthByName</code>).
     */
    export function columnWidths(columns: ColumnWidth[]): { [name: string]: string } {
        const widths: { [name: string]: string } = {};
        for (const column of columns) {
            widths[column.name] = column.defaultWidth != null && column.defaultWidth.length > 0 ? column.defaultWidth : DEFAULT_COLUMN_WIDTH;
        }
        return widths;
    }
}
