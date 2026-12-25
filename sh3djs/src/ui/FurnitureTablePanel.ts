/*
 * Converted from Sweet Home 3D JS 7.5.2's FurnitureTablePanel.js on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * FurnitureTablePanel.js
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
 * A furniture tree table that displays <code>home</code> furniture. What the table shows and how it refreshes is <code>FurnitureTableModel</code>'s.
 * @author Emmanuel Puybaret
 * @author Louis Grignon
 */
class FurnitureTablePanel {
    private readonly container: HTMLElement;
    private readonly preferences: UserPreferences;
    private readonly controller: FurnitureController | null;
    private readonly treeTable: JSTreeTable;
    private readonly preferencesListener: (ev: PropertyChangeEvent) => void;

    /**
     * @param containerId the id of the element of the page that holds the table
     * @param home the home whose furniture is displayed
     * @param preferences the user preferences
     * @param controller the furniture controller of the home, or <code>null</code> for a table that changes nothing
     */
    public constructor(containerId: string, home: Home, preferences: UserPreferences, controller: FurnitureController | null) {
        const container = document.getElementById(containerId);
        if (container == null) {
            throw new TypeError("Cannot read properties of null (the page has no element \"" + containerId + "\")");
        }
        this.container = container;
        this.preferences = preferences;
        this.controller = controller;
        this.treeTable = new JSTreeTable(this.container, this.preferences, this.createTableModel(home));
        this.preferencesListener = (ev: PropertyChangeEvent): void => {
            if (ev.getPropertyName() == "UNIT" || ev.getPropertyName() == "LANGUAGE") {
                this.treeTable.setModel(this.createTableModel(home));
            }
        };
        this.addHomeListeners(home);
        this.preferences.addPropertyChangeListener(this.preferencesListener);
        this.updateData(home);
    }

    /**
     * Returns the HTML element used to view this component at screen.
     */
    public getHTMLElement(): HTMLElement {
        return this.container;
    }

    /**
     * Adds listeners to home to update furniture in table.
     */
    private addHomeListeners(home: Home): void {
        const treeTable = this.treeTable;
        home.addSelectionListener({
            selectionChanged: (): void => {
                treeTable.setSelectedRowsByValue(home.getSelectedItems());
            }
        });

        const homePropertyChangeListener = (): void => {
            treeTable.setModel(this.createTableModel(home));
        };
        home.addPropertyChangeListener("FURNITURE_SORTED_PROPERTY", homePropertyChangeListener);
        home.addPropertyChangeListener("FURNITURE_DESCENDING_SORTED", homePropertyChangeListener);
        home.addPropertyChangeListener("FURNITURE_VISIBLE_PROPERTIES", homePropertyChangeListener);

        const pieceOfFurnitureChangeListener = (ev: PropertyChangeEvent): void => {
            this.updatePieceOfFurnitureData(home, FurnitureTableModel.pieceOf(ev.getSource()), ev.getPropertyName());
        };
        for (const piece of home.getFurniture()) {
            this.listenToPiece(piece, pieceOfFurnitureChangeListener, true);
        }

        home.addFurnitureListener((ev: CollectionEvent<HomePieceOfFurniture>): void => {
            this.updateData(home);
            this.listenToPiece(ev.getItem(), pieceOfFurnitureChangeListener, ev.getType() == CollectionEvent.Type.ADD);
        });

        const levelChangeListener = (): void => {
            this.updateData(home);
        };
        for (const level of home.getLevels()) {
            level.addPropertyChangeListener(levelChangeListener);
        }
        home.addLevelsListener((ev: CollectionEvent<Level>): void => {
            if (ev.getType() == CollectionEvent.Type.ADD) {
                ev.getItem().addPropertyChangeListener(levelChangeListener);
            } else {
                ev.getItem().removePropertyChangeListener(levelChangeListener);
            }
        });
    }

    /**
     * Adds <code>listener</code> to <code>piece</code> and to the pieces of the group it is, or removes it from them.
     */
    private listenToPiece(piece: HomePieceOfFurniture, listener: (ev: PropertyChangeEvent) => void, add: boolean): void {
        const pieces: HomePieceOfFurniture[] = [piece];
        if (piece instanceof HomeFurnitureGroup) {
            for (const groupPiece of piece.getAllFurniture()) {
                pieces.push(groupPiece);
            }
        }
        for (const listened of pieces) {
            if (add) {
                listened.addPropertyChangeListener(listener);
            } else {
                listened.removePropertyChangeListener(listener);
            }
        }
    }

    /**
     * Returns a new table model matching home furniture.
     */
    private createTableModel(home: Home): JSTreeTable.Model {
        const controller = this.controller;
        const visibleProperties = home.getFurnitureVisibleProperties();
        const sortedColumn = home.getFurnitureSortedProperty();
        return {
            columns: FurnitureTableModel.columns(visibleProperties, this.preferences),
            renderCell: (value: unknown, columnName: string, cell: HTMLElement): void => this.renderCell(FurnitureTableModel.pieceOf(value), columnName, cell),
            getValueComparator: FurnitureTableModel.comparator,
            selectionChanged: (selectedValues: unknown[]): void => {
                if (controller != null) {
                    controller.setSelectedFurniture(selectedValues.map(FurnitureTableModel.pieceOf), false);
                }
            },
            rowDoubleClicked: (): void => {
                if (controller != null) {
                    controller.modifySelectedFurniture();
                }
            },
            expandedRowsChanged: (expandedRowsValues: unknown[], expandedRowsIndices: number[] | undefined): void => {
                if (controller != null) {
                    const value = FurnitureTableModel.expandedRowsValue(expandedRowsIndices, home.getProperty(FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY));
                    if (value != null) {
                        controller.setHomeProperty(FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY, value);
                    }
                }
            },
            sortChanged: (newSort: JSTreeTable.Sort): void => {
                if (controller != null) {
                    controller.sortFurniture(FurnitureTableModel.sortedColumnOf(newSort));
                }
            },
            initialState: {
                visibleColumnNames: visibleProperties,
                sort: {
                    columnName: sortedColumn,
                    direction: home.isFurnitureDescendingSorted() ? "desc" : "asc"
                },
                expandedRowsIndices: FurnitureTableModel.expandedRows(home)
            }
        };
    }

    /**
     * Refreshes data list and updates UI.
     */
    private updateData(home: Home): void {
        this.treeTable.setData(FurnitureTableModel.nodes(home.getFurniture()));
    }

    /**
     * Refreshes data row matching the given piece of furniture and its parent groups.
     * @param propertyName the property of the piece that changed; a change with no name refreshes nothing (the base asked the table to refresh a column called null)
     */
    private updatePieceOfFurnitureData(home: Home, piece: HomePieceOfFurniture, propertyName: string | null): void {
        if (propertyName == null) {
            return;
        }
        let groups: HomeFurnitureGroup[] | null = null;
        for (const update of FurnitureTableModel.rowUpdates(propertyName)) {
            if (!update.groups) {
                this.treeTable.updateRowData(piece, update.column);
            } else {
                if (groups == null) {
                    groups = FurnitureTableModel.groupsOf(home.getFurniture(), piece);
                }
                for (const group of groups) {
                    this.treeTable.updateRowData(group, update.column);
                }
            }
        }
    }

    /**
     * Draws the cell of <code>piece</code> in the column <code>columnName</code>: a text for a text or a number, the icon and the name, a colour, a texture or a check box.
     */
    private renderCell(piece: HomePieceOfFurniture, columnName: string, cell: HTMLElement): void {
        const text = FurnitureTableModel.cellText(piece, columnName, this.preferences);
        switch (FurnitureTableModel.cellKind(columnName)) {
            case "name":
                this.renderNameCell(piece, text, cell);
                break;
            case "color":
                this.renderColorCell(piece, text, cell);
                break;
            case "texture":
                this.renderTextureCell(piece, cell);
                break;
            case "boolean":
                this.renderBooleanCell(piece, columnName, cell);
                break;
            case "number":
                cell.textContent = text;
                cell.classList.add("number");
                break;
            case "text":
                cell.textContent = text;
                break;
        }
    }

    private renderNameCell(piece: HomePieceOfFurniture, name: string, cell: HTMLElement): void {
        Dom.clear(cell);
        cell.classList.add("main", "name");
        const iconElement = Dom.element("span");
        iconElement.setAttribute("icon", "true");
        const icon = FurnitureTableModel.iconOf(piece);
        if (icon != null) {
            const showImage = (image: TextureManager.TextureImage): void => {
                iconElement.appendChild(image.cloneNode());
            };
            TextureManager.getInstance().loadTexture(icon, 0, false, {
                textureUpdated: showImage,
                textureError: (): void => showImage(TextureManager.getInstance().getErrorImage())
            });
        } else {
            const emptyImage = Dom.element("img");
            emptyImage.width = 15;
            iconElement.appendChild(emptyImage);
        }
        cell.appendChild(iconElement);
        const nameElement = Dom.element("span");
        nameElement.textContent = name;
        cell.appendChild(nameElement);
    }

    private renderColorCell(piece: HomePieceOfFurniture, text: string, cell: HTMLElement): void {
        cell.textContent = text;
        cell.classList.add("color");
        const color = piece.getColor();
        if (color != null) {
            const colorSquare = Dom.element("div");
            colorSquare.style.backgroundColor = ColorTools.integerToHexadecimalString(color);
            cell.appendChild(colorSquare);
        }
    }

    private renderTextureCell(piece: HomePieceOfFurniture, cell: HTMLElement): void {
        Dom.clear(cell);
        cell.classList.add("texture");
        const texture = piece.getTexture();
        if (texture != null) {
            const previewSquare = Dom.element("div");
            const showImage = (image: TextureManager.TextureImage): void => {
                previewSquare.style.backgroundImage = "url('" + image.src + "')";
            };
            TextureManager.getInstance().loadTexture(CatalogListModel.urlContentOf(texture.getImage()), 0, false, {
                textureUpdated: showImage,
                textureError: (): void => showImage(TextureManager.getInstance().getErrorImage())
            });
            cell.appendChild(previewSquare);
        }
    }

    /**
     * Draws a check box: enabled only for the visibility of a piece that is not in a group, which toggles the visibility of the selected furniture.
     */
    private renderBooleanCell(piece: HomePieceOfFurniture, columnName: string, cell: HTMLElement): void {
        Dom.clear(cell);
        cell.classList.add("boolean");
        const visible = columnName == "VISIBLE";
        const value = columnName == "MOVABLE" ? piece.isMovable() : visible ? piece.isVisible() : piece.isDoorOrWindow();
        const editEnabled = visible && this.isRootPieceOfFurniture(piece);
        const checkbox = Dom.element("input", { type: "checkbox", disabled: !editEnabled, checked: value === true, tabIndex: -1 });
        if (visible) {
            const controller = this.controller;
            checkbox.addEventListener("click", (): void => {
                if (controller != null) {
                    controller.toggleSelectedFurnitureVisibility();
                }
            }, true);
        }
        cell.appendChild(checkbox);
    }

    /**
     * Returns false if furniture is nested in a group.
     */
    private isRootPieceOfFurniture(piece: HomePieceOfFurniture): boolean {
        return this.treeTable.getData().some((node: JSTreeTable.Node): boolean => node.value == piece);
    }

    /**
     * Removes components added to this panel and their listeners.
     */
    public dispose(): void {
        this.treeTable.dispose();
        this.preferences.removePropertyChangeListener(this.preferencesListener);
    }
}
