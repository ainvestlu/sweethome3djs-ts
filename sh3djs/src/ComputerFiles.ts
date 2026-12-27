/*
 * ComputerFiles.ts
 *
 * Written for sweethome3djs-ts (2026-12-21, docs/FORK.md; first as ComputerFiles.js, strict TypeScript since the review of Task 8): the
 * buttons of the page that exchange files with the user's computer. Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 * (the code it extends).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's notice, for the Sweet Home 3D code this file extends:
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
 * The names, the CSV text and the browser file operations of "Open from computer", "Save to computer" and "Export to CSV", and the
 * reader that opens a file of the computer (<code>ComputerFileRecorder</code>), which refuses every content that is not inside the
 * file. Tested by tests/unit/page/ComputerFiles.test.mjs and, in the browser, by tests/e2e/computer-files.spec.ts.
 */
namespace ComputerFiles {
    /** The extension of the files "Save to computer" writes: Sweet Home 3D desktop reads a zip with a Home.xml entry whatever its name. */
    export const HOME_EXTENSION: string = ".sh3d";
    /** The extensions of the homes "Open from computer" accepts (the desktop's .sh3d and the .sh3x this page used to write). */
    export const HOME_EXTENSIONS: string[] = [".sh3d", ".sh3x"];
    /** The text a home with no name is saved under. */
    export const UNNAMED_HOME: string = "home";

    /** The key of each furniture column's title in the "FurnitureTable" resources (the titles of the table, FurnitureTablePanel.js). */
    export const COLUMN_TITLES: {[column: string]: string | undefined} = {
        CATALOG_ID: "catalogIdColumn", NAME: "nameColumn", DESCRIPTION: "descriptionColumn", CREATOR: "creatorColumn",
        LICENSE: "licenseColumn", WIDTH: "widthColumn", DEPTH: "depthColumn", HEIGHT: "heightColumn", X: "xColumn", Y: "yColumn",
        ELEVATION: "elevationColumn", ANGLE: "angleColumn", LEVEL: "levelColumn", MODEL_SIZE: "modelSizeColumn", COLOR: "colorColumn",
        TEXTURE: "textureColumn", MOVABLE: "movableColumn", DOOR_OR_WINDOW: "doorOrWindowColumn", VISIBLE: "visibleColumn",
        PRICE: "priceColumn", VALUE_ADDED_TAX_PERCENTAGE: "valueAddedTaxPercentageColumn", VALUE_ADDED_TAX: "valueAddedTaxColumn",
        PRICE_VALUE_ADDED_TAX_INCLUDED: "priceValueAddedTaxIncludedColumn"
    };

    /**
     * The columns whose cells are text from the home (a spreadsheet would read a leading = + - @ as a formula): neutralized whole. Every other column is
     * written by our own formats from a number or a flag (lengths, angle, size in kilobytes, percentages, <code>#RRGGBB</code>, true or false), and a
     * negative length starts with "-", so it is left as written; the price columns (<code>PRICE_COLUMNS</code>) are neutralized too, except for a
     * negative amount, as defence in depth should a currency text ever carry a formula (<code>priceText</code> already accepts a valid code only).
     */
    const TEXT_COLUMNS: string[] = ["CATALOG_ID", "NAME", "DESCRIPTION", "CREATOR", "LICENSE", "LEVEL", "TEXTURE"];

    /** The columns of an amount of money (<code>priceText</code>). */
    const PRICE_COLUMNS: string[] = ["PRICE", "VALUE_ADDED_TAX", "PRICE_VALUE_ADDED_TAX_INCLUDED"];

    /**
     * Returns a file name without the extension of a home file (.sh3d or .sh3x, whatever its case) and without its folder.
     */
    export function homeNameFromFile(fileName: string): string {
        const name = fileName.substring(fileName.lastIndexOf("/") + 1);
        const lowerCaseName = name.toLowerCase();
        for (const extension of HOME_EXTENSIONS) {
            if (lowerCaseName.length > extension.length
                    && lowerCaseName.lastIndexOf(extension) === lowerCaseName.length - extension.length) {
                return name.substring(0, name.length - extension.length);
            }
        }
        return name;
    }

    /**
     * Returns the name of the file "Save to computer" downloads: the home's name (or the name its file had) with the .sh3d extension.
     * @param homeName the home's name
     * @param defaultHomeName the name of a home never saved, which names no file
     * @param suggestedName the name of the file the home was opened from, if any
     */
    export function homeFileName(homeName: string | null, defaultHomeName: string | undefined, suggestedName: string | undefined): string {
        let name = homeName;
        if (name == null || name === "" || name === defaultHomeName) {
            name = suggestedName !== undefined && suggestedName !== "" ? suggestedName : UNNAMED_HOME;
        }
        return homeNameFromFile(name) + HOME_EXTENSION;
    }

    /** The separator of the CSV fields: a tab, as Sweet Home 3D desktop's furniture export writes them (FurnitureTable.java:1018-1020 at bb90e71). */
    export const CSV_SEPARATOR: string = "\t";

    /**
     * Returns a CSV field: quoted when it holds a tab, a quote or a line break (a quote is doubled). Java writes every field as it is
     * (FurnitureTable.java:1083-1238 at bb90e71), which cuts a row in two at a tab or a line break of a name: the quotes keep the row whole.
     */
    export function csvField(text: string): string {
        return /["\t\r\n]/.test(text) ? "\"" + text.replace(/"/g, "\"\"") + "\"" : text;
    }

    /**
     * Returns the text of a cell of text from a home, which a spreadsheet must not run as a formula: a text that starts with
     * <code>=</code>, <code>+</code>, <code>-</code>, <code>@</code>, a tab or a carriage return gets a leading apostrophe.
     */
    export function neutralizedText(text: string): string {
        return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
    }

    /**
     * Returns the text of a cell of an amount of money: a negative amount ("-", then a digit, a separator, a currency sign or a three-letter code) is a number and is
     * written as it is; anything else that starts with a formula character is neutralized.
     */
    export function neutralizedAmount(text: string): string {
        return /^-(?:[\d.,$]|[^\x00-\x7F]|[A-Z]{3}[\s\d.,])/.test(text) ? text : neutralizedText(text);
    }

    /**
     * Returns whether <code>currency</code> is an ISO 4217 code the browser accepts as a currency: three ASCII upper-case letters, which every browser's Intl accepts as a currency (the home file's text
     * is not trusted: Java ignores an invalid code, <code>Currency.getInstance</code> throwing, FurnitureTable.java:2007-2013 at bb90e71).
     */
    export function isCurrencyCode(currency: string | null): currency is string {
        // Intl accepts every well-formed code (three letters), known or not, as the format shown for an unknown one is the code
        return currency != null && /^[A-Z]{3}$/.test(currency);
    }

    /**
     * Returns the format of the lengths of the CSV text, as Java's export chooses it: the unit's own format for a metric unit and for
     * decimal feet, the format of decimal inches for the other inch units (FurnitureTable.java:1087-1094 at bb90e71).
     */
    export function csvLengthFormat(lengthUnit: LengthUnit): NumberFormat {
        return lengthUnit.isMetric() || lengthUnit === LengthUnit.FOOT_DECIMALS
            ? lengthUnit.getFormat()
            : LengthUnit.INCH_DECIMALS.getFormat();
    }

    /**
     * Returns a value added tax percentage as the furniture table of Java shows it, which its export writes: a percent of the default locale
     * with as many fractions as the percentage has beyond the hundredths (<code>NumberFormat.getPercentInstance()</code> and
     * <code>setMinimumFractionDigits(scale - 2)</code>, FurnitureTable.java:2137-2156 at bb90e71): 0.07 is 7%, 0.029 is 2.9% (never the
     * double's 2.9000000000000004). Without a default locale, the digits and "%".
     */
    export function percentText(percentage: BigDecimal): string {
        const fractionDigits = Math.max(0, percentage.scale() - 2);
        const locale = Locales.getDefault();
        if (locale != null) {
            try {
                return new Intl.NumberFormat(locale.replace("_", "-"),
                    {style: "percent", minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits}).format(percentage.doubleValue());
            } catch (ex) {
                // A locale the browser does not know: the digits below
            }
        }
        return percentage.multiply(new BigDecimal("100")).setScale(fractionDigits, RoundingMode.HALF_UP).toPlainString() + "%";
    }

    /**
     * Returns a price as the furniture table shows it, which Java's export writes (FurnitureTable.java:1995-2024 at bb90e71): in the
     * currency format of the default locale, in <code>currency</code> (a valid code, <code>pieceValue</code> checks it), or its plain digits when there is none.
     */
    export function priceText(price: BigDecimal, currency: string | null): string {
        if (currency == null) {
            return price.toPlainString();
        }
        const format = NumberFormat.getCurrencyInstance();
        format.setCurrency(currency);
        return format.format(price.doubleValue());
    }

    /**
     * Returns the text of a value of a furniture column, as Java's export writes it (FurnitureTable.java:1083-1238 at bb90e71): lengths in
     * <code>lengthFormat</code> (<code>csvLengthFormat</code>), prices and the tax percentage as the table shows them, the angle and the model
     * size in kilobytes as integers.
     * @param columnName a sortable property of the furniture table
     * @param defaultCurrency the currency of a price whose piece has none (the user preferences')
     */
    export function pieceValue(piece: HomePieceOfFurniture, columnName: string, lengthFormat: NumberFormat, defaultCurrency: string | null): string {
        const text = (value: string | null): string => value == null ? "" : value;
        const length = (value: number): string => lengthFormat.format(value);
        const pieceCurrency = piece.getCurrency();
        const currency = isCurrencyCode(pieceCurrency) ? pieceCurrency : isCurrencyCode(defaultCurrency) ? defaultCurrency : null;
        const money = (value: BigDecimal | null): string => value == null ? "" : priceText(value, currency);
        const level = piece.getLevel();
        const color = piece.getColor();
        const texture = piece.getTexture();
        const modelSize = piece.getModelSize();
        const vat = piece.getValueAddedTaxPercentage();
        switch (columnName) {
            case "CATALOG_ID":
                return text(piece.getCatalogId());
            case "NAME":
                return text(piece.getName());
            case "DESCRIPTION":
                return text(piece.getDescription());
            case "CREATOR":
                return text(piece.getCreator());
            case "LICENSE":
                return text(piece.getLicense());
            case "WIDTH":
                return length(piece.getWidth());
            case "DEPTH":
                return length(piece.getDepth());
            case "HEIGHT":
                return length(piece.getHeight());
            case "X":
                return length(piece.getX());
            case "Y":
                return length(piece.getY());
            case "ELEVATION":
                return length(piece.getElevation());
            case "ANGLE":
                return String(Math.round(Angles.toDegrees(piece.getAngle()) + 360) % 360);
            case "LEVEL":
                return level != null ? text(level.getName()) : "";
            case "MODEL_SIZE":
                return modelSize != null && modelSize > 0 ? String(Math.max(1, Math.round(modelSize / 1000))) : "";
            case "COLOR":
                return color != null ? "#" + ("000000" + (color & 0xFFFFFF).toString(16)).slice(-6).toUpperCase() : "";
            case "TEXTURE":
                return texture != null ? text(texture.getName()) : "";
            case "MOVABLE":
                return String(piece.isMovable());
            case "DOOR_OR_WINDOW":
                return String(piece.isDoorOrWindow());
            case "VISIBLE":
                return String(piece.isVisible());
            case "PRICE":
                return money(piece.getPrice());
            case "VALUE_ADDED_TAX_PERCENTAGE":
                return vat != null ? percentText(vat) : "";
            case "VALUE_ADDED_TAX":
                return money(piece.getValueAddedTax());
            case "PRICE_VALUE_ADDED_TAX_INCLUDED":
                return money(piece.getPriceValueAddedTaxIncluded());
            default:
                return "";
        }
    }

    /**
     * Returns the furniture of the home as CSV text: one row per piece (a group, then its pieces), one column per column the furniture
     * table shows, in the table's order, the fields separated by tabs (as Java's export, <code>CSV_SEPARATOR</code>), UTF-8 text starting
     * with a byte order mark so that spreadsheets read the accents. The numbers are written as Java's export writes them
     * (<code>pieceValue</code>), so a spreadsheet of the user's language reads them. A text cell that starts with a formula character gets
     * a leading apostrophe (<code>neutralizedText</code>, and <code>neutralizedAmount</code> for a price); a number never does (X, Y and the elevation may be negative).
     * @param columnTitle the localized title of a column, from its name
     * @param lengthUnit the unit of the user preferences
     * @param defaultCurrency the currency of the user preferences
     */
    export function furnitureCsv(home: Home, columnTitle: (columnName: string) => string, lengthUnit: LengthUnit, defaultCurrency: string | null): string {
        const columns: string[] = [];
        for (const property of home.getFurnitureVisibleProperties()) {
            if (property != null && COLUMN_TITLES[property] !== undefined) {
                columns.push(property);
            }
        }
        const lengthFormat = csvLengthFormat(lengthUnit);
        const lines: string[] = [columns.map((column: string): string => csvField(columnTitle(column))).join(CSV_SEPARATOR)];
        const addPieces = (pieces: HomePieceOfFurniture[]): void => {
            for (const piece of pieces) {
                lines.push(columns.map((column: string): string => {
                    const value = pieceValue(piece, column, lengthFormat, defaultCurrency);
                    return csvField(TEXT_COLUMNS.indexOf(column) >= 0 ? neutralizedText(value)
                        : PRICE_COLUMNS.indexOf(column) >= 0 ? neutralizedAmount(value) : value);
                }).join(CSV_SEPARATOR));
                if (piece instanceof HomeFurnitureGroup) {
                    addPieces(piece.getFurniture());
                }
            }
        };
        addPieces(home.getFurniture());
        return "\uFEFF" + lines.join("\r\n") + "\r\n";
    }

    /**
     * Opens the browser's file chooser and calls <code>fileChosen</code> with the file the user chose (never called when the user cancels).
     * @param accept the accepted extensions, as the accept attribute of a file input lists them
     */
    export function chooseFile(accept: string, fileChosen: (file: File) => void): void {
        const fileInput = document.createElement("input");
        fileInput.hidden = true;
        fileInput.setAttribute("type", "file");
        fileInput.setAttribute("accept", accept);
        document.body.appendChild(fileInput);
        fileInput.addEventListener("change", (): void => {
            document.body.removeChild(fileInput);
            const files = fileInput.files;
            if (files != null && files.length > 0) {
                fileChosen(files[0]);
            }
        });
        fileInput.addEventListener("cancel", (): void => {
            document.body.removeChild(fileInput);
        });
        fileInput.click();
    }

    /**
     * Gives a blob to the browser as a download named <code>fileName</code>.
     */
    export function download(blob: Blob, fileName: string): void {
        const url = URL.createObjectURL(blob);
        const downloadLink = document.createElement("a");
        downloadLink.hidden = true;
        downloadLink.setAttribute("href", url);
        downloadLink.setAttribute("download", fileName);
        document.body.appendChild(downloadLink);
        downloadLink.click();
        setTimeout((): void => {
            document.body.removeChild(downloadLink);
            URL.revokeObjectURL(url);
        }, 500);
    }
}

/**
 * The reader of a home file from the user's computer: a content of the home may be an entry of the file, or a file of the page's own
 * catalogue resources (<code>allowedUrlPrefix</code>, which the fixture homes saved by older versions of this page refer to), and nothing else.
 * A file may also name what the backend stores by its content (<code>storedResources</code>, the address of those resources, followed by the name a sha256 gives one):
 * such a file never changes and reading it does nothing else.
 * Any other URL (the page's PHP scripts, another site, a <code>../</code> out of the catalogue) is refused when the home is read, before anything is fetched.
 */
class ComputerFileHomeXMLHandler extends HomeXMLHandler {
    private readonly allowedUrlPrefix: string;
    private readonly storedResources: string | null;

    public constructor(allowedUrlPrefix: string, storedResources: string | null) {
        super();
        this.allowedUrlPrefix = allowedUrlPrefix;
        this.storedResources = storedResources;
    }

    protected parseContent(elementName: string | null, attributes: Map<string, string>, attributeName: string): Content | null {
        const contentFile = attributes.get(attributeName);
        if (contentFile !== undefined && contentFile.indexOf("://") >= 0) {
            // The URL the loader will fetch, as it computes it: the archive of a "jar:" URL (case matters, as for the loader), else the whole URL
            const content = URLContent.fromURL(contentFile);
            const fetched = content.isJAREntry() ? content.getJAREntryURL() : content.getURL();
            if (!this.isInsideCatalogue(fetched)) {
                throw new Error("The file refers to a content outside itself: " + contentFile);
            }
        }
        return super.parseContent(elementName, attributes, attributeName);
    }

    /**
     * Returns <code>true</code> if the browser, asked to fetch <code>fetched</code>, reaches a file under the allowed prefix: the URL as the browser
     * resolves it (dot segments and their encoded forms included, wherever a "!/" stands), over http or https, with no backslash, no encoded
     * slash, backslash or percent sign in its path (a server may decode them before it resolves the dot segments), and no semicolon, plain or
     * encoded (the browser keeps <code>..;</code> as a plain segment, which Tomcat, Jetty and some proxies read as <code>..</code> with a path
     * parameter: <code>lib/resources/x/..;/..;/writeData.php</code>, final review A, I3). No file of the catalogue has one of them in its name.
     */
    private isInsideCatalogue(fetched: string): boolean {
        let resolved: URL;
        try {
            resolved = new URL(fetched);
        } catch (ex) {
            return false;
        }
        const protocolAllowed = resolved.protocol === "http:" || resolved.protocol === "https:";
        const path = resolved.pathname;
        const plainPath = fetched.indexOf("\\") < 0 && !/%(2f|5c|25|3b)|;/i.test(path);
        return protocolAllowed && plainPath && (resolved.href.indexOf(this.allowedUrlPrefix) === 0 || this.isStoredResource(resolved.href));
    }

    private isStoredResource(href: string): boolean {
        return this.storedResources != null && href.indexOf(this.storedResources) === 0
            && BackendHomeRecorder.STORED_NAME.test(href.substring(this.storedResources.length));
    }
}

/**
 * The recorder of the files of the user's computer: <code>HomeRecorder</code> reading homes with <code>ComputerFileHomeXMLHandler</code>.
 */
class ComputerFileRecorder extends HomeRecorder {
    private readonly allowedUrlPrefix: string;
    private readonly storedResources: string | null;

    /** @param storedResources the address, with its last slash, of the resources the backend stores by their content, if the page has a backend */
    public constructor(configuration: HomeRecorderConfiguration, allowedUrlPrefix: string, storedResources: string | null = null) {
        super(configuration);
        this.allowedUrlPrefix = allowedUrlPrefix;
        this.storedResources = storedResources;
    }

    protected getHomeXMLHandler(): HomeXMLHandler {
        return new ComputerFileHomeXMLHandler(this.allowedUrlPrefix, this.storedResources);
    }
}
