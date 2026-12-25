/*
 * Converted from Sweet Home 3D JS 7.5.2's toolkit.js (JSTreeTable) on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * A flexible tree table which allows grouping (tree aspect), sorting, some inline edition, single/multi selection, contextual menu, copy/paste.
 * Which rows a tree makes, which of them show, how nodes are sorted and the width of the columns is <code>TreeTableModel</code>'s.
 * @author Louis Grignon
 */
class JSTreeTable extends JSComponent {
    private state: JSTreeTable.State = {};
    private selectedRowsValues: unknown[] = [];
    private readonly tableElement: HTMLElement;
    private model: JSTreeTable.Model;
    private columnsWidths: { [name: string]: string };
    private data: JSTreeTable.Node[] = [];
    /** Whether data was ever set: a table made before its data (the constructor shows the model first) makes no rows. */
    private dataSet = false;
    private bodyElement: HTMLElement | null = null;
    /** The rows of <code>bodyElement</code>, in its order. */
    private bodyRows: JSTreeTable.BodyRow[] = [];
    /** The rows of the last data shown, the base's <code>data.sortedList</code>; none for data that was not shown yet. */
    private sortedRows: TreeTableModel.Row<JSTreeTable.Node>[] | null = null;
    private generatingTableRows = false;

    /**
     * @param container html element on which this component is installed
     * @param preferences the current user preferences
     * @param model table's configuration
     * @param data data source for this tree table - defaults to empty data
     */
    public constructor(container: HTMLElement, preferences: UserPreferences, model: JSTreeTable.Model, data?: JSTreeTable.Node[]) {
        super(preferences, container, true);
        this.tableElement = document.createElement("div");
        this.tableElement.classList.add("tree-table");
        container.appendChild(this.tableElement);
        this.model = model;
        this.columnsWidths = TreeTableModel.columnWidths(model.columns);
        this.showModel();
        this.setData(data !== undefined ? data : []);
    }

    /**
     * Sets data and updates rows in UI.
     */
    public setData(data: JSTreeTable.Node[]): void {
        this.data = data;
        this.dataSet = true;
        this.sortedRows = null;
        if (this.isDisplayed()) {
            this.generateTableRows();
            this.fireExpandedRowsChanged();
        }
    }

    /**
     * Updates in UI the data of the row matching the given value.
     * @param value
     * @param columnName name of the column which may have changed
     */
    public updateRowData(value: unknown, columnName?: string): void {
        if (this.isDisplayed()) {
            const sort = this.state.sort;
            if (sort == null || sort.columnName == null || (columnName !== undefined && sort.columnName != columnName)) {
                const columnNames = this.getColumnNames();
                const columnIndex = columnName !== undefined ? columnNames.indexOf(columnName) : 0;
                if (columnIndex >= 0) {
                    for (const bodyRow of this.bodyRows) {
                        if (bodyRow.model.node.value === value) {
                            if (columnName !== undefined) {
                                this.model.renderCell(value, columnName, bodyRow.cells[columnIndex]);
                            } else {
                                for (let j = 0; j < columnNames.length; j++) {
                                    this.model.renderCell(value, columnNames[j], bodyRow.cells[j]);
                                }
                            }
                            break;
                        }
                    }
                }
            } else {
                this.generateTableRows();
            }
        }
    }

    /**
     * Gets current table data.
     */
    public getData(): JSTreeTable.Node[] {
        return this.data;
    }

    public setModel(model: JSTreeTable.Model): void {
        this.model = model;
        this.columnsWidths = TreeTableModel.columnWidths(model.columns);
        this.showModel();
    }

    /**
     * Takes the initial state of the model and shows its headers and rows when this table is displayed.
     */
    private showModel(): void {
        this.updateState(this.model.initialState);
        if (this.isDisplayed()) {
            this.generateTableHeaders();
            this.generateTableRows();
        }
    }

    private isDisplayed(): boolean {
        return window.getComputedStyle(this.getHTMLElement()).display != "none";
    }

    public setSelectedRowsByValue(values: unknown[]): void {
        this.selectedRowsValues = values.slice(0);
        if (this.isDisplayed()) {
            this.expandGroupOfSelectedRows(values);
            // Unselect all
            for (const bodyRow of this.bodyRows) {
                bodyRow.model.selected = false;
                bodyRow.element.classList.remove("selected");
            }
            // Select values
            for (const value of values) {
                for (let j = 0; j < this.bodyRows.length; j++) {
                    if (this.bodyRows[j].model.node.value === value) {
                        this.selectRowAt(j);
                        break;
                    }
                }
            }
            this.scrollToSelectedRowsIfNotVisible();
        }
    }

    /**
     * Selects the row at the given <code>index</code> and its children.
     */
    private selectRowAt(index: number): void {
        const row = this.bodyRows[index];
        row.model.selected = true;
        row.element.classList.add("selected");
        if (row.model.hasChildren && !row.model.collapsed) {
            // Change children selection of expanded group
            for (let i = index + 1; i < this.bodyRows.length; i++) {
                const parent = this.bodyRows[i].model.parent;
                if (parent != null && parent.node.value === row.model.node.value) {
                    this.selectRowAt(i);
                }
            }
        }
    }

    /**
     * Expands the parents of the given values when they are collapsed.
     */
    private expandGroupOfSelectedRows(values: unknown[]): void {
        if (this.isDisplayed()) {
            for (const value of values) {
                for (let j = 0; j < this.bodyRows.length; j++) {
                    const row = this.bodyRows[j];
                    if (row.model.node.value === value) {
                        const parentGroup = row.model.parent;
                        if (row.model.hidden && parentGroup != null) {
                            this.expandOrCollapseRow(parentGroup, true);
                            // Find parent group
                            for (let k = j - 1; k >= 0; k--) {
                                if (parentGroup.node.value === this.bodyRows[k].model.node.value) {
                                    this.bodyRows[k].model.collapsed = false;
                                    this.bodyRows[k].element.classList.remove("collapsed");
                                    // Make sibling rows visible
                                    for (k++; k < this.bodyRows.length; k++) {
                                        const childrenRow = this.bodyRows[k];
                                        const childrenParent = childrenRow.model.parent;
                                        if (childrenParent != null && childrenParent.node.value === parentGroup.node.value) {
                                            childrenRow.model.hidden = false;
                                            childrenRow.element.style.display = "flex";
                                        }
                                    }
                                    if (parentGroup.parent != null) {
                                        this.expandGroupOfSelectedRows([parentGroup.node.value]);
                                    }
                                    break;
                                }
                            }
                        }
                        break;
                    }
                }
            }
        }
    }

    private scrollToSelectedRowsIfNotVisible(): void {
        const body = this.bodyElement;
        if (body == null) {
            return;
        }
        const selectedRows = body.querySelectorAll<HTMLElement>(".selected");
        if (selectedRows.length > 0) {
            // If one selected row is visible, do not change scroll
            for (let i = 0; i < selectedRows.length; i++) {
                const selectedRow = selectedRows[i];
                const rowTop = selectedRow.offsetTop - body.offsetTop;
                const rowBottom = rowTop + selectedRow.clientHeight;
                if (rowTop >= body.scrollTop && rowBottom <= (body.scrollTop + body.clientHeight)) {
                    return;
                }
            }
            body.scrollTop = selectedRows[0].offsetTop - body.offsetTop;
        }
    }

    private fireExpandedRowsChanged(): void {
        const expandedRowsValues = this.state.expandedRowsValues;
        if (expandedRowsValues != null) {
            this.updateExpandedRowsIndices();
            this.model.expandedRowsChanged(expandedRowsValues, this.state.expandedRowsIndices);
        }
    }

    /**
     * Refreshes expandedRowsIndices from expandedRowsValues.
     */
    private updateExpandedRowsIndices(): void {
        const expandedRowsValues = this.state.expandedRowsValues;
        if (expandedRowsValues != null && this.sortedRows != null) {
            this.state.expandedRowsIndices = TreeTableModel.indicesOf(this.sortedRows, expandedRowsValues, (node: JSTreeTable.Node): unknown => node.value);
        }
    }

    private fireSortChanged(): void {
        if (this.state.sort != null) {
            this.model.sortChanged(this.state.sort);
        }
    }

    private updateState(stateProperties: JSTreeTable.State | undefined): void {
        if (stateProperties != null) {
            CoreTools.merge(this.state, stateProperties);
        }
    }

    private getValueComparator(): ((value1: unknown, value2: unknown) => number) | null {
        return this.model.getValueComparator(this.state.sort);
    }

    private generateTableHeaders(): void {
        let head = this.tableElement.querySelector<HTMLElement>("[header]");
        if (head == null) {
            head = document.createElement("div");
            head.setAttribute("header", "true");
            this.tableElement.appendChild(head);
            this.tableElement.appendChild(document.createElement("br"));
        }
        Dom.clear(head);

        for (const column of this.model.columns) {
            const headCell = document.createElement("div");
            head.appendChild(headCell);
            headCell.setAttribute("cell", "true");
            headCell.textContent = column.label;
            headCell.dataset["name"] = column.name;
            if (this.state.sort != null && this.state.sort.columnName == column.name) {
                headCell.classList.add("sort");
                if (this.state.sort.direction == "desc") {
                    headCell.classList.add("descending");
                }
            }
            headCell.style.width = this.columnsWidths[column.name];
        }
        this.registerEventListener(head.children, "click", (ev: Event): void => {
            const headCell = ev.currentTarget;
            if (headCell instanceof HTMLElement) {
                const columnName = headCell.dataset["name"];
                if (columnName !== undefined) {
                    this.sortTable(columnName, headCell.classList.contains("sort") && !headCell.classList.contains("descending"));
                }
            }
        });
    }

    private generateTableRows(): void {
        if (!this.dataSet) {
            return;
        }
        if (this.bodyElement == null) {
            // Ensure body element exists
            this.generateBody();
        } else if (!this.generatingTableRows) {
            // Invoke later table update
            this.generatingTableRows = true;
            setTimeout((): void => this.generateBody(), 0);
        }
    }

    /**
     * Replaces the body of the table with the rows of the data, in the order of the sort and with the groups that were expanded.
     */
    private generateBody(): void {
        const data = this.data;
        const previousBody = this.bodyElement;
        let scrollTop = 0;
        if (previousBody != null) {
            scrollTop = previousBody.scrollTop;
            previousBody.remove();
        }
        const body = document.createElement("div");
        body.setAttribute("body", "true");
        this.bodyElement = body;

        // Generate simplified table model: a sorted list of items
        const comparator = this.getValueComparator();
        const order = (nodes: JSTreeTable.Node[]): JSTreeTable.Node[] => comparator == null
            ? nodes
            : TreeTableModel.sort(nodes, (node1: JSTreeTable.Node, node2: JSTreeTable.Node): number => comparator(node1.value, node2.value), false);
        const orderedChildren: Map<JSTreeTable.Node, JSTreeTable.Node[]> = new Map();
        const childrenOf = (node: JSTreeTable.Node): JSTreeTable.Node[] => {
            let children = orderedChildren.get(node);
            if (children === undefined) {
                children = order(Array.isArray(node.children) ? node.children : []);
                orderedChildren.set(node, children);
            }
            return children;
        };
        const roots = order(data);
        let rows = TreeTableModel.rows(roots, childrenOf, (): boolean => false);
        this.sortedRows = rows;

        // Synchronize expandedRowsIndices/expandedRowsValues & flag groups as expanded, and children as visible
        this.updateExpandedRowsIndices();
        const expandedRowsIndices = this.state.expandedRowsIndices;
        if (expandedRowsIndices != null && expandedRowsIndices.length > 0) {
            const expandedNodes = TreeTableModel.nodesAt(rows, expandedRowsIndices);
            if (expandedNodes.length > 0) {
                this.state.expandedRowsValues = expandedNodes.map((node: JSTreeTable.Node): unknown => node.value);
            }
            rows = TreeTableModel.rows(roots, childrenOf, (node: JSTreeTable.Node): boolean => expandedNodes.indexOf(node) > -1);
            this.sortedRows = rows;
        }
        TreeTableModel.markSelected(rows, (node: JSTreeTable.Node): boolean => this.selectedRowsValues.indexOf(node.value) > -1);

        // Generate DOM for items
        const columnNames = this.getColumnNames();
        this.bodyRows = rows.map((row: TreeTableModel.Row<JSTreeTable.Node>): JSTreeTable.BodyRow => this.generateRowElement(columnNames, row));
        for (const bodyRow of this.bodyRows) {
            body.appendChild(bodyRow.element);
        }
        this.tableElement.appendChild(body);
        body.scrollTop = scrollTop;
        this.generatingTableRows = false;
    }

    private generateRowElement(columnNames: string[], rowModel: TreeTableModel.Row<JSTreeTable.Node>): JSTreeTable.BodyRow {
        const rowElement = document.createElement("div");
        rowElement.setAttribute("row", "true");
        const cells: HTMLElement[] = [];
        const bodyRow: JSTreeTable.BodyRow = { model: rowModel, element: rowElement, cells };

        let mainCell: HTMLElement | null = null;
        for (const columnName of columnNames) {
            const cell = document.createElement("div");
            cell.setAttribute("cell", "true");
            this.model.renderCell(rowModel.node.value, columnName, cell);
            cell.style.width = this.columnsWidths[columnName];
            if (mainCell == null || cell.classList.contains("main")) {
                mainCell = cell;
            }
            rowElement.appendChild(cell);
            cells.push(cell);
        }

        if (mainCell != null) {
            mainCell.classList.add("main");
            mainCell.style.paddingLeft = (15 + rowModel.depth * 10) + "px";
            if (rowModel.hasChildren) {
                this.registerEventListener(mainCell, "click", (ev: Event): void => {
                    if (ev instanceof MouseEvent && ev.clientX < 16) {
                        ev.stopImmediatePropagation();
                        this.toggleGroup(bodyRow);
                    }
                });
                rowElement.classList.add("group");
                if (rowModel.collapsed) {
                    rowElement.classList.add("collapsed");
                }
            }
        }
        if (rowModel.hidden) {
            rowElement.style.display = "none";
        }
        if (rowModel.selected) {
            rowElement.classList.add("selected");
        }

        this.registerEventListener(rowElement, "click", (ev: Event): void => {
            const rowValue = rowModel.node.value;
            if (ev instanceof MouseEvent && (OperatingSystem.isMacOSX() ? ev.metaKey : ev.ctrlKey)) {
                const index = this.selectedRowsValues.indexOf(rowValue);
                if (index < 0) {
                    rowElement.classList.add("selected");
                    this.selectedRowsValues.push(rowValue);
                } else {
                    rowElement.classList.remove("selected");
                    this.selectedRowsValues.splice(index, 1);
                }
            } else {
                rowElement.classList.add("selected");
                this.selectedRowsValues = [rowValue];
            }
            if (typeof this.model.selectionChanged == "function") {
                this.model.selectionChanged(this.selectedRowsValues);
            }
        });
        this.registerEventListener(rowElement, "dblclick", (): void => {
            if (typeof this.model.rowDoubleClicked == "function") {
                this.model.rowDoubleClicked(rowModel.node.value);
            }
        });
        return bodyRow;
    }

    /**
     * Collapses the group of <code>groupRow</code> when it is expanded, else expands it, and shows or hides the rows below it.
     */
    private toggleGroup(groupRow: JSTreeTable.BodyRow): void {
        const expanded = groupRow.element.classList.contains("collapsed");
        this.expandOrCollapseRow(groupRow.model, expanded);
        groupRow.model.collapsed = !expanded;
        if (expanded) {
            groupRow.element.classList.remove("collapsed");
        } else {
            groupRow.element.classList.add("collapsed");
        }
        for (const bodyRow of this.bodyRows) {
            const rowCollapsed = TreeTableModel.isInCollapsedGroup(bodyRow.model);
            if (expanded && bodyRow.model.hidden !== rowCollapsed) {
                bodyRow.element.classList.add("selected");
            }
            bodyRow.model.hidden = rowCollapsed;
            bodyRow.element.style.display = rowCollapsed ? "none" : "flex";
        }
    }

    /**
     * @param rowModel
     * @param expand true if expanded, false if collapsed
     */
    private expandOrCollapseRow(rowModel: TreeTableModel.Row<JSTreeTable.Node>, expand: boolean): void {
        if (this.state.expandedRowsValues == null) {
            this.state.expandedRowsValues = [];
        }
        const expandedRowsValues = this.state.expandedRowsValues;
        const index = expandedRowsValues.indexOf(rowModel.node.value);
        if (expand) {
            if (index < 0) {
                expandedRowsValues.push(rowModel.node.value);
                this.fireExpandedRowsChanged();
            }
        } else if (index >= 0) {
            expandedRowsValues.splice(index, 1);
            this.fireExpandedRowsChanged();
        }
    }

    private sortTable(columnName: string, descending: boolean): void {
        if (this.state.sort == null) {
            this.state.sort = {};
        }
        this.state.sort.columnName = columnName;
        this.state.sort.direction = descending ? "desc" : "asc";
        this.fireSortChanged();
    }

    /**
     * Returns the names of the columns displayed in this table.
     */
    private getColumnNames(): string[] {
        return this.model.columns.map((column: JSTreeTable.Column): string => column.name);
    }

    /**
     * Removes components added to this panel and their listeners.
     */
    public override dispose(): void {
        super.dispose();
        this.container.removeChild(this.tableElement);
    }
}

namespace JSTreeTable {
    /** A node of the data: a value (what a row shows and selects) with the nodes below it. */
    export interface Node {
        value: unknown;
        children?: Node[];
    }

    export interface Column {
        name: string;
        orderIndex?: number;
        label: string;
        /** A css width, such as "2em". */
        defaultWidth?: string;
    }

    export type Sort = { columnName?: string | null; direction?: "asc" | "desc" };

    /**
     * The state of a table: <code>expandedRowsIndices</code> (index in the sorted rows) and <code>expandedRowsValues</code> (the expanded rows by their values) name the same
     * rows; the values are kept up to date and take precedence.
     */
    export type State = {
        visibleColumnNames?: string[];
        expandedRowsIndices?: number[];
        expandedRowsValues?: unknown[];
        sort?: Sort;
    };

    /** A table's configuration. */
    export interface Model {
        columns: Column[];
        /** Renders the cell of a value and a column name into the given element. */
        renderCell(value: unknown, columnName: string, cell: HTMLElement): void;
        /** Returns the comparator of the values for a sort (<code>null</code> for the order of the data). */
        getValueComparator(sortConfig: Sort | undefined): ((value1: unknown, value2: unknown) => number) | null;
        /** Called when a row selection changes, passing updated selected values. */
        selectionChanged?(values: unknown[]): void;
        /** Called when a row is double clicked, passing row's value. */
        rowDoubleClicked?(value: unknown): void;
        expandedRowsChanged(expandedRowsValues: unknown[], expandedRowsIndices: number[] | undefined): void;
        sortChanged(sort: Sort): void;
        initialState?: State;
    }

    /** A row of the body: its place in the tree, its element and the elements of its cells. */
    export interface BodyRow {
        readonly model: TreeTableModel.Row<Node>;
        readonly element: HTMLElement;
        readonly cells: HTMLElement[];
    }
}
