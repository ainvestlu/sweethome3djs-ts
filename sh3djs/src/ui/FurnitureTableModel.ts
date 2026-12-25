/*
 * FurnitureTableModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's furniture table decides with no DOM (the page-code wave, plan 6, Task 14, ruling P6-B): the columns the home
 * shows, the kind and the text of each cell, the comparator of a sort, the tree of the furniture, the expanded groups a home stores, and which rows a change of a piece's
 * property refreshes. The decisions are those of the base FurnitureTablePanel.js (`git show 78d70cf7:sh3djs/src/FurnitureTablePanel.js`, cited FTP:<line>) and, for the text a
 * column shows, of Java's FurnitureTable (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/swing/FurnitureTable.java`, cited FT:<line>).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>FurnitureTablePanel</code>.
 */
namespace FurnitureTableModel {
    /** The name of the home property that stores the expanded groups (FTP:47). */
    export const EXPANDED_ROWS_VISUAL_PROPERTY = "com.eteks.sweethome3d.SweetHome3D.ExpandedGroups";

    /** What a column's cell is made of: the panel draws each kind its own way. */
    export type CellKind = "text" | "number" | "name" | "color" | "texture" | "boolean";

    /** A column that the table can show: its name, the key of its title in the "FurnitureTable" resources and its width when it is not the default. */
    interface ColumnSpec {
        readonly name: string;
        readonly titleKey: string;
        readonly defaultWidth?: string;
    }

    /** The columns, in the order of the base's <code>availableColumns</code> (FTP:151-246). */
    const COLUMNS: ColumnSpec[] = [
        { name: "CATALOG_ID", titleKey: "catalogIdColumn", defaultWidth: "4rem" },
        { name: "NAME", titleKey: "nameColumn", defaultWidth: "14rem" },
        { name: "DESCRIPTION", titleKey: "descriptionColumn", defaultWidth: "14rem" },
        { name: "WIDTH", titleKey: "widthColumn" },
        { name: "DEPTH", titleKey: "depthColumn" },
        { name: "HEIGHT", titleKey: "heightColumn" },
        { name: "MOVABLE", titleKey: "movableColumn" },
        { name: "DOOR_OR_WINDOW", titleKey: "doorOrWindowColumn" },
        { name: "COLOR", titleKey: "colorColumn" },
        { name: "TEXTURE", titleKey: "textureColumn" },
        { name: "VISIBLE", titleKey: "visibleColumn" },
        { name: "X", titleKey: "xColumn" },
        { name: "Y", titleKey: "yColumn" },
        { name: "ELEVATION", titleKey: "elevationColumn" },
        { name: "ANGLE", titleKey: "angleColumn" },
        { name: "MODEL_SIZE", titleKey: "modelSizeColumn" },
        { name: "CREATOR", titleKey: "creatorColumn" },
        { name: "LICENSE", titleKey: "licenseColumn", defaultWidth: "5rem" },
        { name: "PRICE", titleKey: "priceColumn" },
        { name: "VALUE_ADDED_TAX", titleKey: "valueAddedTaxColumn" },
        { name: "VALUE_ADDED_TAX_PERCENTAGE", titleKey: "valueAddedTaxPercentageColumn" },
        { name: "PRICE_VALUE_ADDED_TAX_INCLUDED", titleKey: "priceValueAddedTaxIncludedColumn" },
        { name: "LEVEL", titleKey: "levelColumn" }
    ];

    /** The formats of an angle, a model size and a percentage, made once as the base made them (FTP:66-67); the currency format stays per call (FTP:640-645). */
    let integerFormat: IntegerFormat | undefined;
    let decimalFormat: DecimalFormat | undefined;

    /** Returns the format of whole numbers, made at its first use (a format reads the page's locale, which a script that is only loaded must not). */
    function integerFormatOf(): IntegerFormat {
        if (integerFormat === undefined) {
            integerFormat = new IntegerFormat();
        }
        return integerFormat;
    }

    /** Returns the default decimal format, made at its first use. */
    function decimalFormatOf(): DecimalFormat {
        if (decimalFormat === undefined) {
            decimalFormat = new DecimalFormat();
        }
        return decimalFormat;
    }

    /** One more refresh of the table that a change of a property asks for: of the changed piece's row, or of the rows of the groups that hold the piece. */
    export interface RowUpdate {
        readonly groups: boolean;
        readonly column: string;
    }

    /**
     * Returns the columns of <code>visibleProperties</code> that the table can show, in the order of the properties, each with its title (FTP:249-257).
     */
    export function columns(visibleProperties: ReadonlyArray<string | null>, preferences: UserPreferences): JSTreeTable.Column[] {
        const visibleColumns: JSTreeTable.Column[] = [];
        for (const property of visibleProperties) {
            for (const column of COLUMNS) {
                if (property == column.name) {
                    const visibleColumn: JSTreeTable.Column = {
                        name: column.name,
                        label: ResourceAction.getLocalizedLabelText(preferences, "FurnitureTable", column.titleKey)
                    };
                    if (column.defaultWidth !== undefined) {
                        visibleColumn.defaultWidth = column.defaultWidth;
                    }
                    visibleColumns.push(visibleColumn);
                }
            }
        }
        return visibleColumns;
    }

    /**
     * Returns the indices of the rows <code>home</code> stores as expanded groups: the entries of its property <code>EXPANDED_ROWS_VISUAL_PROPERTY</code> that are numbers, when
     * the home was saved by version 5000 or later (FTP:258-271).
     */
    export function expandedRows(home: Home): number[] {
        const indices: number[] = [];
        if (home.getVersion() >= 5000) {
            const expandedRows = home.getProperty(EXPANDED_ROWS_VISUAL_PROPERTY);
            if (expandedRows != null) {
                for (const entry of expandedRows.split(",")) {
                    const rowIndex = parseInt(entry);
                    if (!isNaN(rowIndex)) {
                        indices.push(rowIndex);
                    }
                }
            }
        }
        return indices;
    }

    /**
     * Returns the value to store in the home's property <code>EXPANDED_ROWS_VISUAL_PROPERTY</code> for the expanded rows <code>indices</code>, or <code>null</code> when the
     * home keeps nothing: the property is not written when it is not set and no row is expanded (FTP:697-702).
     */
    export function expandedRowsValue(indices: number[] | undefined, currentValue: string | null): string | null {
        if (indices === undefined) {
            throw new TypeError("Cannot read properties of undefined (reading 'join')");
        }
        const propertyValue = indices.join(",");
        return currentValue != null || propertyValue.length > 0 ? propertyValue : null;
    }

    /**
     * Returns the name of the column a sort is by, to give to the furniture controller.
     * @throws TypeError if the sort names none (the controller refuses a missing name: <code>FurnitureController.sortFurniture</code>)
     */
    export function sortedColumnOf(sort: JSTreeTable.Sort): string {
        const columnName = sort.columnName;
        Objects.requireTarget(columnName, "String.equals(Object)", "furniturePropertyName");
        return columnName;
    }

    /**
     * Returns <code>value</code> as a piece of the home.
     * @throws TypeError if it is not one (the base read the value as a piece)
     */
    export function pieceOf(value: unknown): HomePieceOfFurniture {
        if (!(value instanceof HomePieceOfFurniture)) {
            throw new TypeError("The value of a row of the furniture table is a piece of furniture");
        }
        return value;
    }

    /**
     * Returns the comparator of the pieces' sort: the ascending one of the sorted column, as the Java table's (<code>HomePieceOfFurniture.getFurnitureComparator</code>,
     * FT:2859-2865), or <code>null</code> when no column is sorted (FTP:279-292). The descending order is the table's: it sorts with <code>TreeTableModel.sort</code>, which
     * keeps equal pieces in their order as Java's <code>Collections.reverseOrder</code> does (FT:2950-2952, after <code>Collections.sort</code>, FT:2842-2843).
     */
    export function comparator(sort: JSTreeTable.Sort | undefined): ((value1: unknown, value2: unknown) => number) | null {
        if (sort === undefined || sort.columnName == null) {
            return null;
        }
        const furnitureComparator = HomePieceOfFurniture.getFurnitureComparator(sort.columnName);
        if (furnitureComparator == null) {
            return null;
        }
        return (value1: unknown, value2: unknown): number => furnitureComparator(pieceOf(value1), pieceOf(value2));
    }

    /**
     * Returns the nodes of the table for <code>furniture</code>: a node per piece, and below a group the nodes of the pieces it holds (FTP:329-344).
     */
    export function nodes(furniture: HomePieceOfFurniture[]): JSTreeTable.Node[] {
        return furniture.map((piece: HomePieceOfFurniture): JSTreeTable.Node => {
            if (piece instanceof HomeFurnitureGroup) {
                return { value: piece, children: nodes(piece.getFurniture()) };
            }
            return { value: piece };
        });
    }

    /**
     * Returns what a cell of the column <code>property</code> is made of (FTP:624-695).
     */
    export function cellKind(property: string): CellKind {
        switch (property) {
            case "NAME":
                return "name";
            case "COLOR":
                return "color";
            case "TEXTURE":
                return "texture";
            case "MOVABLE":
            case "DOOR_OR_WINDOW":
            case "VISIBLE":
                return "boolean";
            case "WIDTH":
            case "DEPTH":
            case "HEIGHT":
            case "X":
            case "Y":
            case "ELEVATION":
            case "ANGLE":
            case "MODEL_SIZE":
            case "PRICE":
            case "VALUE_ADDED_TAX_PERCENTAGE":
            case "VALUE_ADDED_TAX":
            case "PRICE_VALUE_ADDED_TAX_INCLUDED":
                return "number";
            default:
                return "text";
        }
    }

    /**
     * Returns the text the cell of <code>piece</code> in the column <code>property</code> shows, as a text, never as markup: the text of a text, number or name cell
     * (FTP:624-695; Java's renderers: size FT:1909-1925, price FT:1995-2025, angle FT:2091-2109, model size FT:2114-2132, level FT:1799-1815), "-" for the colour of a piece with no colour and for a column the table has none of, and nothing for
     * the cells that show an image or a check box. A number is formatted by the unit's format (a size), the integer format (an angle, a model size in KB) or the default
     * decimal format (a percentage); a price by the currency format of the piece's currency, or the preferences'.
     */
    export function cellText(piece: HomePieceOfFurniture, property: string, preferences: UserPreferences): string {
        switch (property) {
            case "CATALOG_ID":
                return PanelText.textOf(piece.getCatalogId());
            case "NAME":
                return PanelText.textOf(piece.getName());
            case "DESCRIPTION":
                return PanelText.textOf(piece.getDescription());
            case "CREATOR":
                return PanelText.textOf(creatorOf(piece));
            case "LICENSE":
                return PanelText.textOf(piece.getLicense());
            case "WIDTH":
                return sizeText(piece.getWidth(), preferences);
            case "DEPTH":
                return sizeText(piece.getDepth(), preferences);
            case "HEIGHT":
                return sizeText(piece.getHeight(), preferences);
            case "X":
                return sizeText(piece.getX(), preferences);
            case "Y":
                return sizeText(piece.getY(), preferences);
            case "ELEVATION":
                return sizeText(piece.getElevation(), preferences);
            case "ANGLE":
                return integerFormatOf().format(Math.round(Angles.toDegrees(piece.getAngle()) + 360) % 360);
            case "LEVEL": {
                const level = piece.getLevel();
                return level != null ? PanelText.textOf(level.getName()) : "";
            }
            case "MODEL_SIZE": {
                const modelSize = piece.getModelSize();
                return modelSize != null && modelSize > 0 ? integerFormatOf().format(Math.max(1, Math.round(modelSize / 1000))) : "";
            }
            case "COLOR":
                return piece.getColor() != null ? "" : "-";
            case "TEXTURE":
            case "MOVABLE":
            case "DOOR_OR_WINDOW":
            case "VISIBLE":
                return "";
            case "PRICE":
                return priceText(piece, piece.getPrice(), preferences);
            case "VALUE_ADDED_TAX_PERCENTAGE": {
                const percentage = piece.getValueAddedTaxPercentage();
                return percentage != null ? decimalFormatOf().format(percentage.doubleValue() * 100) : "";
            }
            case "VALUE_ADDED_TAX":
                return priceText(piece, piece.getValueAddedTax(), preferences);
            case "PRICE_VALUE_ADDED_TAX_INCLUDED":
                return priceText(piece, piece.getPriceValueAddedTaxIncluded(), preferences);
            default:
                return "-";
        }
    }

    /** What the check box of a boolean cell shows: whether it is checked and whether it can be changed (FTP:644-695). */
    export interface BooleanCell {
        readonly checked: boolean;
        readonly editable: boolean;
    }

    /**
     * Returns the state of the check box of <code>piece</code> in the boolean column <code>columnName</code>: checked as the piece is movable, visible or a door or window,
     * and editable only for the visibility of a piece that is not in a group, which the table's own rows <code>data</code> tell (FTP:644-695).
     */
    export function booleanCell(piece: HomePieceOfFurniture, columnName: string, data: JSTreeTable.Node[]): BooleanCell {
        const visible = columnName == "VISIBLE";
        const value = columnName == "MOVABLE" ? piece.isMovable() : visible ? piece.isVisible() : piece.isDoorOrWindow();
        return { checked: value === true, editable: visible && isRoot(data, piece) };
    }

    /** Returns whether <code>piece</code> is one of the roots <code>data</code> of the table, that is not nested in a group (FTP:698-702). */
    export function isRoot(data: JSTreeTable.Node[], piece: HomePieceOfFurniture): boolean {
        return data.some((node: JSTreeTable.Node): boolean => node.value == piece);
    }

    function sizeText(size: number, preferences: UserPreferences): string {
        return preferences.getLengthUnit().getFormat().format(size);
    }

    /**
     * Returns the text of a price: nothing without a price, else the price in the currency of the piece, or the preferences' when it has none. A currency that is none
     * is the text "null" to the format, which then writes it before the number, as the base did (item 129).
     */
    function priceText(piece: HomePieceOfFurniture, price: BigDecimal | null, preferences: UserPreferences): string {
        const pieceCurrency = piece.getCurrency();
        const currency = pieceCurrency == null ? preferences.getCurrency() : pieceCurrency;
        const currencyFormat = NumberFormat.getCurrencyInstance();
        currencyFormat.setCurrency(String(currency));
        return price == null ? "" : currencyFormat.format(price.doubleValue());
    }

    /**
     * Returns the creator of <code>piece</code>, followed by the creators of its texture, or of the textures of its materials, that are not its own; <code>null</code>
     * for a piece with no creator (FTP:576-612, FT:1844-1888).
     */
    export function creatorOf(piece: HomePieceOfFurniture): string | null {
        let creator = piece.getCreator();
        if (creator != null) {
            const texture = piece.getTexture();
            if (texture != null) {
                const textureCreator = texture.getCreator();
                if (textureCreator != null && creator != textureCreator) {
                    creator += ", " + textureCreator;
                }
            } else {
                const modelCreator = creator;
                const materials = piece.getModelMaterials();
                if (materials != null) {
                    for (const material of materials) {
                        if (material != null) {
                            const materialTexture = material.getTexture();
                            if (materialTexture != null) {
                                const textureCreator = materialTexture.getCreator();
                                if (textureCreator != null && modelCreator != textureCreator && creator.indexOf(", " + textureCreator) == -1) {
                                    creator += ", " + textureCreator;
                                }
                            }
                        }
                    }
                }
            }
        }
        return creator;
    }

    /**
     * Returns the icon of <code>piece</code> that its name cell shows: the group icon of the page's resources for a group, else the piece's own, which may be none
     * (FTP:451-453, 464-468).
     */
    export function iconOf(piece: HomePieceOfFurniture): URLContent | null {
        if (piece instanceof HomeFurnitureGroup) {
            return new URLContent(ZIPTools.getScriptFolder() + "resources/groupIcon.png");
        }
        const icon = piece.getIcon();
        return icon == null ? null : PanelText.urlContentOf(icon);
    }

    /**
     * Returns the groups of <code>furniture</code> that the table must refresh when <code>piece</code> changes, innermost first: the groups on the way to the piece, looked up
     * in the first group of each list only (FTP:358-371: after the first group of a list, the search ends with that group's answer; item 130).
     */
    export function groupsOf(furniture: HomePieceOfFurniture[], piece: HomePieceOfFurniture): HomeFurnitureGroup[] {
        const groups: HomeFurnitureGroup[] = [];
        const search = (list: HomePieceOfFurniture[]): boolean => {
            for (const candidate of list) {
                if (candidate === piece) {
                    return true;
                } else if (candidate instanceof HomeFurnitureGroup) {
                    const found = search(candidate.getFurniture());
                    if (found) {
                        groups.push(candidate);
                    }
                    return found;
                }
            }
            return false;
        };
        search(furniture);
        return groups;
    }

    /**
     * Returns the refreshes that a change of the piece property <code>propertyName</code> asks for, in order: the column of that name, then, for the price and the
     * percentage of the tax, the columns that are worked out from them (FTP:373-393).
     */
    export function rowUpdates(propertyName: string): RowUpdate[] {
        const updates: RowUpdate[] = [{ groups: false, column: propertyName }];
        const piece = (column: string): void => {
            updates.push({ groups: false, column });
        };
        const groups = (column: string): void => {
            updates.push({ groups: true, column });
        };
        if (propertyName == "PRICE" || propertyName == "VALUE_ADDED_TAX_PERCENTAGE") {
            groups(propertyName);
            piece("PRICE_VALUE_ADDED_TAX_INCLUDED");
            groups("PRICE_VALUE_ADDED_TAX_INCLUDED");
        }
        if (propertyName == "VALUE_ADDED_TAX_PERCENTAGE") {
            groups(propertyName);
            piece("VALUE_ADDED_TAX");
            groups("VALUE_ADDED_TAX");
        }
        if (propertyName == "CURRENCY") {
            piece("PRICE");
            groups("PRICE");
            piece("PRICE_VALUE_ADDED_TAX_INCLUDED");
            groups("PRICE_VALUE_ADDED_TAX_INCLUDED");
        }
        return updates;
    }
}
