/*
 * ComputerFiles.js
 *
 * Written for sweethome3djs-ts (2026-12-21, docs/FORK.md); the page's buttons that exchange files with the user's computer.
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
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
 * The names, the CSV text and the browser file operations of "Open from computer", "Save to computer" and "Export to CSV".
 * The pure functions (homeFileName, homeNameFromFile, csvField, furnitureCsv) are unit-tested (tests/unit/page/ComputerFiles.test.mjs);
 * chooseFile and download touch the DOM and are covered by the e2e suite (tests/e2e/computer-files.spec.ts).
 * @ignore
 */
var ComputerFiles = {
  /** The extension of the files "Save to computer" writes: Sweet Home 3D desktop reads a zip with a Home.xml entry whatever its name. */
  HOME_EXTENSION: ".sh3d",
  /** The extensions of the homes "Open from computer" accepts (the desktop's .sh3d and the .sh3x this page used to write). */
  HOME_EXTENSIONS: [".sh3d", ".sh3x"],
  /** The text a home with no name is saved under. */
  UNNAMED_HOME: "home"
};

/**
 * Returns a file name without the extension of a home file (.sh3d or .sh3x, whatever its case).
 * @param {string} fileName
 * @return {string}
 */
ComputerFiles.homeNameFromFile = function(fileName) {
  var name = fileName.substring(fileName.lastIndexOf("/") + 1);
  var lowerCaseName = name.toLowerCase();
  for (var i = 0; i < ComputerFiles.HOME_EXTENSIONS.length; i++) {
    var extension = ComputerFiles.HOME_EXTENSIONS[i];
    if (lowerCaseName.length > extension.length
        && lowerCaseName.lastIndexOf(extension) === lowerCaseName.length - extension.length) {
      return name.substring(0, name.length - extension.length);
    }
  }
  return name;
};

/**
 * Returns the name of the file "Save to computer" downloads: the home's name (or the name its file had) with the .sh3d extension.
 * @param {string|null} homeName the home's name
 * @param {string|undefined} defaultHomeName the name of a home never saved, which names no file
 * @param {string|undefined} suggestedName the name of the file the home was opened from, if any
 * @return {string}
 */
ComputerFiles.homeFileName = function(homeName, defaultHomeName, suggestedName) {
  var name = homeName;
  if (name === null || name === undefined || name === "" || name === defaultHomeName) {
    name = suggestedName !== undefined && suggestedName !== "" ? suggestedName : ComputerFiles.UNNAMED_HOME;
  }
  return ComputerFiles.homeNameFromFile(name) + ComputerFiles.HOME_EXTENSION;
};

/**
 * Returns a CSV field: quoted when it holds a comma, a quote or a line break (a quote is doubled).
 * @param {string} text
 * @return {string}
 */
ComputerFiles.csvField = function(text) {
  return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
};

/**
 * Returns the text of a value of a furniture column.
 * @param {HomePieceOfFurniture} piece
 * @param {string} columnName a sortable property of the furniture table
 * @return {string}
 * @private
 */
ComputerFiles.pieceValue = function(piece, columnName) {
  var text = function(value) {
    return value === null || value === undefined ? "" : String(value);
  };
  var number = function(value) {
    // Lengths in centimetres, as the home keeps them, rounded to a tenth of a millimetre as the table's format does
    return value === null || value === undefined ? "" : String(Math.round(value * 100) / 100);
  };
  var money = function(value) {
    return value === null || value === undefined ? "" : value.toString();
  };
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
      return number(piece.getWidth());
    case "DEPTH":
      return number(piece.getDepth());
    case "HEIGHT":
      return number(piece.getHeight());
    case "X":
      return number(piece.getX());
    case "Y":
      return number(piece.getY());
    case "ELEVATION":
      return number(piece.getElevation());
    case "ANGLE":
      return String(Math.round(Angles.toDegrees(piece.getAngle()) + 360) % 360);
    case "LEVEL":
      return piece.getLevel() !== null ? text(piece.getLevel().getName()) : "";
    case "MODEL_SIZE":
      return piece.getModelSize() !== null && piece.getModelSize() > 0 ? String(Math.max(1, Math.round(piece.getModelSize() / 1000))) : "";
    case "COLOR":
      return piece.getColor() !== null ? "#" + ("000000" + (piece.getColor() & 0xFFFFFF).toString(16)).slice(-6).toUpperCase() : "";
    case "TEXTURE":
      return piece.getTexture() !== null ? text(piece.getTexture().getName()) : "";
    case "MOVABLE":
      return String(piece.isMovable());
    case "DOOR_OR_WINDOW":
      return String(piece.isDoorOrWindow());
    case "VISIBLE":
      return String(piece.isVisible());
    case "PRICE":
      return money(piece.getPrice());
    case "VALUE_ADDED_TAX_PERCENTAGE":
      return piece.getValueAddedTaxPercentage() !== null ? String(Number(piece.getValueAddedTaxPercentage().toString()) * 100) : "";
    case "VALUE_ADDED_TAX":
      return money(piece.getValueAddedTax());
    case "PRICE_VALUE_ADDED_TAX_INCLUDED":
      return money(piece.getPriceValueAddedTaxIncluded());
    default:
      return "";
  }
};

/** The key of each furniture column's title in the "FurnitureTable" resources (the titles of the table, FurnitureTablePanel.js). */
ComputerFiles.COLUMN_TITLES = {
  CATALOG_ID: "catalogIdColumn", NAME: "nameColumn", DESCRIPTION: "descriptionColumn", CREATOR: "creatorColumn",
  LICENSE: "licenseColumn", WIDTH: "widthColumn", DEPTH: "depthColumn", HEIGHT: "heightColumn", X: "xColumn", Y: "yColumn",
  ELEVATION: "elevationColumn", ANGLE: "angleColumn", LEVEL: "levelColumn", MODEL_SIZE: "modelSizeColumn", COLOR: "colorColumn",
  TEXTURE: "textureColumn", MOVABLE: "movableColumn", DOOR_OR_WINDOW: "doorOrWindowColumn", VISIBLE: "visibleColumn",
  PRICE: "priceColumn", VALUE_ADDED_TAX_PERCENTAGE: "valueAddedTaxPercentageColumn", VALUE_ADDED_TAX: "valueAddedTaxColumn",
  PRICE_VALUE_ADDED_TAX_INCLUDED: "priceValueAddedTaxIncludedColumn"
};

/**
 * Returns the furniture of the home as CSV text: one row per piece (a group, then its pieces), one column per column the furniture
 * table shows, in the table's order, UTF-8 text starting with a byte order mark so that spreadsheets read the accents.
 * Lengths are in centimetres and a price has no currency symbol.
 * @param {Home} home
 * @param {function(string): string} columnTitle the localized title of a column, from its name
 * @return {string}
 */
ComputerFiles.furnitureCsv = function(home, columnTitle) {
  var columns = [];
  var visibleProperties = home.getFurnitureVisibleProperties();
  for (var i = 0; i < visibleProperties.length; i++) {
    if (ComputerFiles.COLUMN_TITLES[visibleProperties[i]] !== undefined) {
      columns.push(visibleProperties[i]);
    }
  }
  var lines = [];
  lines.push(columns.map(function(column) {
      return ComputerFiles.csvField(columnTitle(column));
    }).join(","));
  var addPieces = function(pieces) {
    for (var j = 0; j < pieces.length; j++) {
      var piece = pieces[j];
      lines.push(columns.map(function(column) {
          return ComputerFiles.csvField(ComputerFiles.pieceValue(piece, column));
        }).join(","));
      if (piece instanceof HomeFurnitureGroup) {
        addPieces(piece.getFurniture());
      }
    }
  };
  addPieces(home.getFurniture());
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
};

/**
 * Opens the browser's file chooser and calls <code>fileChosen</code> with the file the user chose (never called when the user cancels).
 * @param {string} accept the accepted extensions, as the accept attribute of a file input lists them
 * @param {function(File)} fileChosen
 */
ComputerFiles.chooseFile = function(accept, fileChosen) {
  var fileInput = document.createElement("input");
  fileInput.hidden = true;
  fileInput.setAttribute("type", "file");
  fileInput.setAttribute("accept", accept);
  document.body.appendChild(fileInput);
  fileInput.addEventListener("change", function() {
      document.body.removeChild(fileInput);
      if (fileInput.files[0]) {
        fileChosen(fileInput.files[0]);
      }
    });
  fileInput.addEventListener("cancel", function() {
      document.body.removeChild(fileInput);
    });
  fileInput.click();
};

/**
 * Gives a blob to the browser as a download named <code>fileName</code>.
 * @param {Blob} blob
 * @param {string} fileName
 */
ComputerFiles.download = function(blob, fileName) {
  var downloadLink = document.createElement("a");
  downloadLink.hidden = true;
  downloadLink.setAttribute("href", URL.createObjectURL(blob));
  downloadLink.setAttribute("download", fileName);
  document.body.appendChild(downloadLink);
  downloadLink.click();
  setTimeout(function() {
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(downloadLink.getAttribute("href"));
    }, 500);
};
