// The RecordedUserPreferences of the base commit ed99785 (sh3djs/src/UserPreferences.js, lines 28-897, upstream's JS edition), renamed
// BaseRecordedUserPreferences and edited only to follow renames. tests/unit/page/RecordedUserPreferences.test.mjs runs it in the page next to the
// TypeScript class to check that each reads what the other wrote (plan 4, Task 5, review focus 2). Never edited otherwise: it is the oracle. Upstream's licence header follows.

/*
 * UserPreferences.js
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

// Requires core.js

/**
 * User's preferences, synchronized with a backend.
 * @param {{furnitureCatalogURLs: string[],
 *          furnitureResourcesURLBase: string,
 *          texturesCatalogURLs: string[],
 *          texturesResourcesURLBase: string,
 *          writePreferencesURL: string,
 *          readPreferencesURL: string,
 *          writeResourceURL: string,
 *          readResourceURL: string,
 *          writePreferencesResourceURL: string,
 *          readPreferencesResourceURL: string,
 *          defaultUserLanguage: string,
 *          writingObserver: {writeStarted: Function, 
 *                            writeSucceeded: Function, 
 *                            writeFailed: Function, 
 *                            connectionFound: Function, 
 *                            connectionLost: Function}
 *         }} [configuration] preferences configuration.
 *              If configuration.writePreferencesResourceURL / configuration.readPreferencesResourceURL is missing,
 *              configuration.writeResourceURL / configuration.readResourceURL will be used.
 * @constructor
 * @extends UserPreferences
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
function BaseRecordedUserPreferences(configuration) {
  UserPreferences.call(this);

  if (configuration !== undefined) {
    this.furnitureCatalogUrls = configuration.furnitureCatalogURLs;
    this.furnitureResourcesUrlBase = configuration.furnitureResourcesURLBase;
    this.texturesCatalogUrls = configuration.texturesCatalogURLs;
    this.texturesResourcesUrlBase = configuration.texturesResourcesURLBase;
    this.writePreferencesUrl = configuration.writePreferencesURL;
    this.readPreferencesUrl = configuration.readPreferencesURL;
    this.writeResourceUrl = configuration.writePreferencesResourceURL !== undefined 
        ? configuration.writePreferencesResourceURL : configuration.writeResourceURL;
    this.readResourceUrl = configuration.readPreferencesResourceURL !== undefined 
        ? configuration.readPreferencesResourceURL : configuration.readResourceURL;
    this.writingObserver = configuration.writingObserver;
  }
  
  var userLanguage;
  if (configuration !== undefined && configuration.defaultUserLanguage !== undefined) {
    userLanguage = configuration.defaultUserLanguage;
  } else { 
    userLanguage = this.getLanguage();
  }

  this.ignoredActionTips = {};
  this.uploadingBlobs = {};
  this.properties = {};
  this.setFurnitureCatalog(new FurnitureCatalog());
  this.setTexturesCatalog(new TexturesCatalog());
  if (this.readPreferencesUrl) {
    this.updatePreferencesFromProperties(this.properties, userLanguage, false);
    this.readPreferences(this.properties, userLanguage);
  } else {
    // Initialize properties from default preferences
    this.updatePreferencesFromProperties(this.properties, userLanguage, true);
    this.addListeners();
  }

}
BaseRecordedUserPreferences.prototype = Object.create(UserPreferences.prototype);
BaseRecordedUserPreferences.prototype.constructor = BaseRecordedUserPreferences;

BaseRecordedUserPreferences.LANGUAGE                                  = "language";
BaseRecordedUserPreferences.UNIT                                      = "unit";
BaseRecordedUserPreferences.CURRENCY                                  = "currency";
BaseRecordedUserPreferences.VALUE_ADDED_TAX_ENABLED                   = "valueAddedTaxEnabled";
BaseRecordedUserPreferences.DEFAULT_VALUE_ADDED_TAX_PERCENTAGE        = "defaultValueAddedTaxPercentage";
BaseRecordedUserPreferences.FURNITURE_CATALOG_VIEWED_IN_TREE          = "furnitureCatalogViewedInTree";
BaseRecordedUserPreferences.NAVIGATION_PANEL_VISIBLE                  = "navigationPanelVisible";
BaseRecordedUserPreferences.EDITING_IN_3D_VIEW_ENABLED                = "editingIn3DViewEnabled";
BaseRecordedUserPreferences.AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED = "aerialViewCenteredOnSelectionEnabled";
BaseRecordedUserPreferences.OBSERVER_CAMERA_SELECTED_AT_CHANGE        = "observerCameraSelectedAtChange";
BaseRecordedUserPreferences.MAGNETISM_ENABLED                         = "magnetismEnabled";
BaseRecordedUserPreferences.RULERS_VISIBLE                            = "rulersVisible";
BaseRecordedUserPreferences.GRID_VISIBLE                              = "gridVisible";
BaseRecordedUserPreferences.DEFAULT_FONT_NAME                         = "defaultFontName";
BaseRecordedUserPreferences.FURNITURE_VIEWED_FROM_TOP                 = "furnitureViewedFromTop";
BaseRecordedUserPreferences.FURNITURE_MODEL_ICON_SIZE                 = "furnitureModelIconSize";
BaseRecordedUserPreferences.ROOM_FLOOR_COLORED_OR_TEXTURED            = "roomFloorColoredOrTextured";
BaseRecordedUserPreferences.WALL_PATTERN                              = "wallPattern";
BaseRecordedUserPreferences.NEW_WALL_PATTERN                          = "newWallPattern";
BaseRecordedUserPreferences.NEW_WALL_THICKNESS                        = "newWallThickness";
BaseRecordedUserPreferences.NEW_WALL_HEIGHT                           = "newHomeWallHeight";
BaseRecordedUserPreferences.NEW_WALL_BASEBOARD_THICKNESS              = "newWallBaseboardThickness";
BaseRecordedUserPreferences.NEW_WALL_BASEBOARD_HEIGHT                 = "newWallBaseboardHeight";
BaseRecordedUserPreferences.NEW_FLOOR_THICKNESS                       = "newFloorThickness";
BaseRecordedUserPreferences.AUTO_SAVE_DELAY_FOR_RECOVERY              = "autoSaveDelayForRecovery";
BaseRecordedUserPreferences.RECENT_HOMES                              = "recentHomes#";
BaseRecordedUserPreferences.IGNORED_ACTION_TIP                        = "ignoredActionTip#";
BaseRecordedUserPreferences.TEXTURE_NAME                              = "textureName#";
BaseRecordedUserPreferences.TEXTURE_CREATOR                           = "textureCreator#";
BaseRecordedUserPreferences.TEXTURE_CATEGORY                          = "textureCategory#";
BaseRecordedUserPreferences.TEXTURE_IMAGE                             = "textureImage#";
BaseRecordedUserPreferences.TEXTURE_WIDTH                             = "textureWidth#";
BaseRecordedUserPreferences.TEXTURE_HEIGHT                            = "textureHeight#";

/**
 * Returns value of property in properties map, and return defaultValue if value is null or undefined.
 * @param {string, string} properties
 * @param {string} propertyKey
 * @param {any} [defaultValue]
 * @return {any} property's value
 * @private
 */
BaseRecordedUserPreferences.prototype.getProperty = function(properties, propertyKey, defaultValue) {
  if (properties[propertyKey] === undefined || properties[propertyKey] === null) {
    return defaultValue;
  }
  return properties[propertyKey];
}

/**
 * Returns preferences internal properties.
 * @return {string, string}
 * @private
 */
BaseRecordedUserPreferences.prototype.getProperties = function() {
  return this.properties;
}

/**
 * Sets value of a property in properties map.
 * @param {string, string} properties
 * @param {string} propertyKey
 * @param {any} propertyValue
 * @private
 */
BaseRecordedUserPreferences.prototype.setProperty = function(properties, propertyKey, propertyValue) {
  properties[propertyKey] = propertyValue;
}

/**
 * Removes the given property in properties map.
 * @param {string, string} properties
 * @param {string} propertyKey
 * @private
 */
BaseRecordedUserPreferences.prototype.removeProperty = function(properties, propertyKey) {
  delete properties[propertyKey];
}

/**
 * Updates saved preferences from the given properties.
 * @param {string, string} properties 
 * @param {string}         defaultUserLanguage
 * @param {boolean}        updateCatalogs  
 * @private
 */
BaseRecordedUserPreferences.prototype.updatePreferencesFromProperties = function(properties, defaultUserLanguage, updateCatalogs) {
  this.setLanguage(this.getProperty(properties, BaseRecordedUserPreferences.LANGUAGE, defaultUserLanguage));

  // Read default furniture and textures catalog
  if (updateCatalogs) {
    this.updateDefaultCatalogs();
  }
  this.readModifiableTexturesCatalog(properties);

  var defaultPreferences = new DefaultUserPreferences(false, defaultUserLanguage);
  defaultPreferences.setLanguage(this.getLanguage());

  // Fill default patterns catalog
  var patternsCatalog = defaultPreferences.getPatternsCatalog();
  this.setPatternsCatalog(patternsCatalog);

  // Read other preferences
  var unit = LengthUnit[this.getProperty(properties, BaseRecordedUserPreferences.UNIT)];
  if (!unit) {
    unit = defaultPreferences.getLengthUnit();
  }
  this.setUnit(unit);

  this.setCurrency(this.getProperty(properties, BaseRecordedUserPreferences.CURRENCY, defaultPreferences.getCurrency()));
  this.setValueAddedTaxEnabled(
      this.getProperty(properties, BaseRecordedUserPreferences.VALUE_ADDED_TAX_ENABLED, 
          '' + defaultPreferences.isValueAddedTaxEnabled()) == 'true');
  var percentage = this.getProperty(properties, BaseRecordedUserPreferences.DEFAULT_VALUE_ADDED_TAX_PERCENTAGE);
  var valueAddedTaxPercentage = defaultPreferences.getDefaultValueAddedTaxPercentage();
  if (percentage !== null) {
    try {
      valueAddedTaxPercentage = new BigDecimal(percentage);
    } catch (ex) {
    }
  }
  this.setDefaultValueAddedTaxPercentage(valueAddedTaxPercentage);
  this.setFurnitureCatalogViewedInTree(
      this.getProperty(properties, BaseRecordedUserPreferences.FURNITURE_CATALOG_VIEWED_IN_TREE, 
          '' + defaultPreferences.isFurnitureCatalogViewedInTree()) == 'true');
  this.setNavigationPanelVisible(
      this.getProperty(properties, BaseRecordedUserPreferences.NAVIGATION_PANEL_VISIBLE, 
          '' + defaultPreferences.isNavigationPanelVisible()) == 'true');
  this.setEditingIn3DViewEnabled(
      this.getProperty(properties, BaseRecordedUserPreferences.EDITING_IN_3D_VIEW_ENABLED, 
          '' + defaultPreferences.isEditingIn3DViewEnabled()) == 'true');
  this.setAerialViewCenteredOnSelectionEnabled(
      this.getProperty(properties, BaseRecordedUserPreferences.AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED,
          '' + defaultPreferences.isAerialViewCenteredOnSelectionEnabled()) == 'true');
  this.setObserverCameraSelectedAtChange(
      this.getProperty(properties, BaseRecordedUserPreferences.OBSERVER_CAMERA_SELECTED_AT_CHANGE, 
          '' + defaultPreferences.isObserverCameraSelectedAtChange()) == 'true');
  this.setMagnetismEnabled(
      this.getProperty(properties, BaseRecordedUserPreferences.MAGNETISM_ENABLED, 'true') == 'true');
  this.setRulersVisible(
      this.getProperty(properties, BaseRecordedUserPreferences.RULERS_VISIBLE, '' + defaultPreferences.isRulersVisible()) == 'true');
  this.setGridVisible(
      this.getProperty(properties, BaseRecordedUserPreferences.GRID_VISIBLE, '' + defaultPreferences.isGridVisible()) == 'true');
  this.setDefaultFontName(this.getProperty(properties, BaseRecordedUserPreferences.DEFAULT_FONT_NAME, defaultPreferences.getDefaultFontName()));
  this.setFurnitureViewedFromTop(
      this.getProperty(properties, BaseRecordedUserPreferences.FURNITURE_VIEWED_FROM_TOP, 
          '' + defaultPreferences.isFurnitureViewedFromTop()) == 'true');
  this.setFurnitureModelIconSize(parseInt(this.getProperty(properties, BaseRecordedUserPreferences.FURNITURE_MODEL_ICON_SIZE,  
      '' + defaultPreferences.getFurnitureModelIconSize())));
  this.setFloorColoredOrTextured(
      this.getProperty(properties, BaseRecordedUserPreferences.ROOM_FLOOR_COLORED_OR_TEXTURED, 
          '' + defaultPreferences.isRoomFloorColoredOrTextured()) == 'true');

  try {
    this.setWallPattern(patternsCatalog.getPattern(this.getProperty(properties, BaseRecordedUserPreferences.WALL_PATTERN, 
        defaultPreferences.getWallPattern().getName())));
  } catch (ex) {
    // Ensure wall pattern always exists even if new patterns are added in future versions
    this.setWallPattern(defaultPreferences.getWallPattern());
  }

  try {
    if (defaultPreferences.getNewWallPattern() != null) {
      this.setNewWallPattern(patternsCatalog.getPattern(this.getProperty(properties, BaseRecordedUserPreferences.NEW_WALL_PATTERN,
          defaultPreferences.getNewWallPattern().getName())));
    }
  } catch (ex) {
    // Keep new wall pattern unchanged
  }

  this.setNewWallThickness(parseFloat(this.getProperty(properties, BaseRecordedUserPreferences.NEW_WALL_THICKNESS,
      '' + defaultPreferences.getNewWallThickness())));
  this.setNewWallHeight(parseFloat(this.getProperty(properties, BaseRecordedUserPreferences.NEW_WALL_HEIGHT,
      '' + defaultPreferences.getNewWallHeight())));
  this.setNewWallBaseboardThickness(defaultPreferences.getNewWallBaseboardThickness());
  this.setNewWallBaseboardHeight(defaultPreferences.getNewWallBaseboardHeight());
  this.setNewWallBaseboardThickness(parseFloat(this.getProperty(properties, BaseRecordedUserPreferences.NEW_WALL_BASEBOARD_THICKNESS,
      '' + defaultPreferences.getNewWallBaseboardThickness())));
  this.setNewWallBaseboardHeight(parseFloat(this.getProperty(properties, BaseRecordedUserPreferences.NEW_WALL_BASEBOARD_HEIGHT,
      '' + defaultPreferences.getNewWallBaseboardHeight())));
  this.setNewFloorThickness(parseFloat(this.getProperty(properties, BaseRecordedUserPreferences.NEW_FLOOR_THICKNESS,
      '' + defaultPreferences.getNewFloorThickness())));
  this.setAutoSaveDelayForRecovery(parseInt(this.getProperty(properties, BaseRecordedUserPreferences.AUTO_SAVE_DELAY_FOR_RECOVERY,
       '' + defaultPreferences.getAutoSaveDelayForRecovery())));
  // Read recent homes list
  var recentHomes = [];
  for (var i = 1; i <= this.getRecentHomesMaxCount(); i++) {
    var recentHome = this.getProperty(properties, BaseRecordedUserPreferences.RECENT_HOMES + i);
    if (recentHome != null) {
      recentHomes.push(recentHome);
    }
  }
  this.setRecentHomes(recentHomes);

  // Read ignored action tips
  for (var i = 1; ; i++) {
    var ignoredActionTip = this.getProperty(properties, BaseRecordedUserPreferences.IGNORED_ACTION_TIP + i, "");
    if (ignoredActionTip.length == 0) {
      break;
    } else {
      this.ignoredActionTips[ignoredActionTip] = true;
    }
  }
}

/**
 * Adds listeners to update catalogs and follow properties to save.
 * @private
 */
BaseRecordedUserPreferences.prototype.addListeners = function() {
  var preferences = this;
  this.addPropertyChangeListener("LANGUAGE", function() {
      preferences.updateDefaultCatalogs();
    });

  // Add a listener to track written properties and ignore the other ones during a call to write
  var savedPropertyListener = function() {
      preferences.writtenPropertiesUpdated = true;
    };
  var writtenProperties = ["LANGUAGE", "UNIT", "CURRENCY", "VALUE_ADDED_TAX_ENABLED", "DEFAULT_VALUE_ADDED_TAX_PERCENTAGE",
      "FURNITURE_CATALOG_VIEWED_IN_TREE", "NAVIGATION_PANEL_VISIBLE", "EDITING_IN_3D_VIEW_ENABLED", "AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED",
      "OBSERVER_CAMERA_SELECTED_AT_CHANGE", "MAGNETISM_ENABLED", "GRID_VISIBLE", "DEFAULT_FONT_NAME", "FURNITURE_VIEWED_FROM_TOP",
      "FURNITURE_MODEL_ICON_SIZE", "ROOM_FLOOR_COLORED_OR_TEXTURED", "NEW_WALL_PATTERN", "NEW_WALL_THICKNESS",
      "NEW_WALL_HEIGHT", "NEW_WALL_BASEBOARD_THICKNESS", "NEW_WALL_BASEBOARD_HEIGHT", "NEW_FLOOR_THICKNESS"];
  for (var i = 0; i < writtenProperties.length; i++) {
    var writtenProperty = writtenProperties[i];
    this.addPropertyChangeListener(writtenProperty, savedPropertyListener);
  }
  this.getTexturesCatalog().addTexturesListener(savedPropertyListener);
}

/**
 * Read preferences properties from backend.
 * @param {string, string} properties
 * @private
 */
BaseRecordedUserPreferences.prototype.readPreferences = function(properties, defaultUserLanguage) {
  try {
    var preferences = this;
    var updateJsonPreferences = function(jsonPreferences) {
        if (jsonPreferences != null) {
          var preferencesData = JSON.parse(jsonPreferences);
          for (var i in preferencesData) {
            properties [i] = preferencesData [i];
          }
        } 
        preferences.updatePreferencesFromProperties(properties, defaultUserLanguage, true);
        preferences.addListeners();
      };
      
    if (this.readPreferencesUrl.indexOf(LocalStorageURLContent.LOCAL_STORAGE_PREFIX) === 0) {
      var key = this.readPreferencesUrl.substring(LocalStorageURLContent.LOCAL_STORAGE_PREFIX.length);
      updateJsonPreferences(localStorage.getItem(key));
    } else if (this.readPreferencesUrl.indexOf(IndexedDBURLContent.INDEXED_DB_PREFIX) === 0) {
      new IndexedDBURLContent(this.readPreferencesUrl).getBlob({
          blobReady: function(blob) {
            var reader = new FileReader();
            // Use onload rather that addEventListener for Cordova support
            reader.onload = function() {
                updateJsonPreferences(reader.result);
              };
            reader.readAsText(blob);
          },
          blobError : function(status, error) {
            preferences.updateDefaultCatalogs();
            preferences.addListeners();
            if (status != -1) {
              console.log("Can't read preferences from indexedDB " + status + " " + error);
            }
          }
        });
    } else {
      var request = new XMLHttpRequest();
      var querySeparator = this.readPreferencesUrl.indexOf('?') != -1 ? '&' : '?';
      request.open("GET", this.readPreferencesUrl + querySeparator + "requestId=" + Uuids.randomUUID(), true); 
      request.addEventListener("load", function() {
          if (request.readyState === XMLHttpRequest.DONE
              && request.status === 200) {
            updateJsonPreferences(request.responseText);
          } else {
            preferences.updateDefaultCatalogs();
            preferences.addListeners();
          }
        });
      var errorListener = function(ev) {
          console.log("Can't read preferences from server");
          preferences.updateDefaultCatalogs();
          preferences.addListeners();
        };
      request.addEventListener("error", errorListener);
      request.addEventListener("timeout", errorListener);
      request.timeout = 10000;
      request.send();
    }
  } catch (ex) {
    console.log(ex);
    preferences.updateDefaultCatalogs();    
    preferences.addListeners();
  }
}

/**
 * @private
 */
BaseRecordedUserPreferences.prototype.updateDefaultCatalogs = function() {
  // Delete default pieces of current furniture catalog
  var furnitureCatalog = this.getFurnitureCatalog();
  for (var i = furnitureCatalog.getCategories().length - 1; i >= 0; i--) {
    var category = furnitureCatalog.getCategory(i);
    for (var j = category.getFurniture().length - 1; j >= 0; j--) {
      var piece = category.getPieceOfFurniture(j);
      if (!piece.isModifiable()) {
        furnitureCatalog['delete'](piece); // Can't call delete method directly because delete is a JS reserved word 
      }
    }
  }

  // Add default pieces
  var resourceFurnitureCatalog = typeof DefaultFurnitureCatalog === "function"
      ? (Array.isArray(this.furnitureCatalogUrls)
          ? this.readFurnitureCatalogFromResource(this.furnitureCatalogUrls, this.furnitureResourcesUrlBase)
          : new DefaultFurnitureCatalog(this))
      : new FurnitureCatalog();
  for (var i = 0; i < resourceFurnitureCatalog.getCategories().length; i++) {
    var category = resourceFurnitureCatalog.getCategory(i);
    for (var j = 0; j < category.getFurniture().length; j++) {
      var piece = category.getPieceOfFurniture(j);
      furnitureCatalog.add(category, piece);
    }
  }

  // Delete default textures of current textures catalog
  var texturesCatalog = this.getTexturesCatalog();
  for (var i = texturesCatalog.getCategories().length - 1; i >= 0; i--) {
    var category = texturesCatalog.getCategory(i);
    for (var j = category.getTextures().length - 1; j >= 0; j--) {
      var texture = category.getTexture(j);
      if (!texture.isModifiable()) {
        texturesCatalog['delete'](texture);
      }
    }
  }
  
  // Add default textures
  var resourceTexturesCatalog = typeof DefaultTexturesCatalog === "function"
      ? (Array.isArray(this.texturesCatalogUrls)
          ? this.readTexturesCatalogFromResource(this.texturesCatalogUrls, this.texturesResourcesUrlBase)
          : new DefaultTexturesCatalog(this))
      : new TexturesCatalog();

  for (var i = 0; i < resourceTexturesCatalog.getCategories().length; i++) {
    var category = resourceTexturesCatalog.getCategory(i);
    for (var j = 0; j < category.getTextures().length; j++) {
      var texture = category.getTexture(j);
      texturesCatalog.add(category, texture);
    }
  }
}

/**
 * Returns the furniture catalog contained from the given resources.
 * @param {Array} furnitureCatalogUrls
 * @param {String} furnitureResourcesUrlBase
 * @protected
 */
BaseRecordedUserPreferences.prototype.readFurnitureCatalogFromResource = function(furnitureCatalogUrls, furnitureResourcesUrlBase) {
  return new DefaultFurnitureCatalog(furnitureCatalogUrls, furnitureResourcesUrlBase);
}

/**
 * Returns the textures catalog contained from the the given resources.
 * @param {Array} texturesCatalogUrls
 * @param {String} texturesResourcesUrlBase
 * @protected
 */
BaseRecordedUserPreferences.prototype.readTexturesCatalogFromResource = function(texturesCatalogUrls, texturesResourcesUrlBase) {
  return new DefaultTexturesCatalog(texturesCatalogUrls, texturesResourcesUrlBase);
}

/**
 * Reads modifiable textures catalog from preferences.
 * @param {string, string} properties 
 * @private
 */
BaseRecordedUserPreferences.prototype.readModifiableTexturesCatalog = function(properties) {
  var texture;
  for (var i = 1; (texture = this.readModifiableTexture(properties, i)) != null; i++) {
    if (texture.getImage().getURL() != "") {
      var textureCategory = this.readModifiableTextureCategory(properties, i);
      this.getTexturesCatalog().add(textureCategory, texture);
    }
  }
}

/**
 * Returns the modifiable texture read from <code>properties</code> at the given <code>index</code>.
 * @param {string, string} properties 
 * @param {number} index  the index of the read texture
 * @return the read texture or <code>null</code> if the texture at the given index doesn't exist.
 * @protected
 */
BaseRecordedUserPreferences.prototype.readModifiableTexture = function(properties, index) {
  var name = this.getProperty(properties, BaseRecordedUserPreferences.TEXTURE_NAME + index, null);
  if (name == null) {
    // Return null if key textureName# doesn't exist
    return null;
  }
  var image = URLContent.fromURL(this.getProperty(properties, BaseRecordedUserPreferences.TEXTURE_IMAGE + index, ""));
  var width = parseFloat(this.getProperty(properties, BaseRecordedUserPreferences.TEXTURE_WIDTH + index, "0.1"));
  var height = parseFloat(this.getProperty(properties, BaseRecordedUserPreferences.TEXTURE_HEIGHT + index, "0.1"));
  var creator = this.getProperty(properties, BaseRecordedUserPreferences.TEXTURE_CREATOR + index, null);
  return new CatalogTexture(null, name, image, width, height, creator, true);
}

/**
* Returns the category of a texture at the given <code>index</code>
* read from <code>properties</code>.
 * @param {string, string} properties 
 * @param {number} index  the index of the read texture
 * @protected
*/
BaseRecordedUserPreferences.prototype.readModifiableTextureCategory = function(properties, index) {
  var category = this.getProperty(properties, BaseRecordedUserPreferences.TEXTURE_CATEGORY + index, "");
  return new TexturesCategory(category);
}

/**
 * Writes user preferences to properties, and sends to the <code>writePreferencesUrl</code> (if
 * given at the creation) a JSON content describing preferences.
 */
BaseRecordedUserPreferences.prototype.write = function() {
  UserPreferences.prototype.write.call(this);

  // Write actually preferences only if written properties were updated
  if (this.writtenPropertiesUpdated) {
    var properties = this.getProperties();
    this.writeModifiableTexturesCatalog(properties);
   
    // Write other preferences
    this.setProperty(properties, BaseRecordedUserPreferences.LANGUAGE, this.getLanguage());
    this.setProperty(properties, BaseRecordedUserPreferences.UNIT, this.getLengthUnit().name());
    var currency = this.getCurrency();
    if (currency === null) {
      this.removeProperty(properties, BaseRecordedUserPreferences.CURRENCY);
    } else {
      this.setProperty(properties, BaseRecordedUserPreferences.CURRENCY, currency);
    }
    this.setProperty(properties, BaseRecordedUserPreferences.VALUE_ADDED_TAX_ENABLED, '' + this.isValueAddedTaxEnabled());
    var valueAddedTaxPercentage = this.getDefaultValueAddedTaxPercentage();
    if (valueAddedTaxPercentage === null) {
      this.removeProperty(properties, BaseRecordedUserPreferences.DEFAULT_VALUE_ADDED_TAX_PERCENTAGE);
    } else {
      this.setProperty(properties, BaseRecordedUserPreferences.DEFAULT_VALUE_ADDED_TAX_PERCENTAGE, valueAddedTaxPercentage.toPlainString());
    }
    this.setProperty(properties, BaseRecordedUserPreferences.FURNITURE_CATALOG_VIEWED_IN_TREE, '' + this.isFurnitureCatalogViewedInTree());
    this.setProperty(properties, BaseRecordedUserPreferences.NAVIGATION_PANEL_VISIBLE, '' + this.isNavigationPanelVisible());
    this.setProperty(properties, BaseRecordedUserPreferences.EDITING_IN_3D_VIEW_ENABLED, '' + this.isEditingIn3DViewEnabled());
    this.setProperty(properties, BaseRecordedUserPreferences.AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED, '' + this.isAerialViewCenteredOnSelectionEnabled());
    this.setProperty(properties, BaseRecordedUserPreferences.OBSERVER_CAMERA_SELECTED_AT_CHANGE, '' + this.isObserverCameraSelectedAtChange());
    this.setProperty(properties, BaseRecordedUserPreferences.MAGNETISM_ENABLED, '' + this.isMagnetismEnabled());
    this.setProperty(properties, BaseRecordedUserPreferences.RULERS_VISIBLE, '' + this.isRulersVisible());
    this.setProperty(properties, BaseRecordedUserPreferences.GRID_VISIBLE, '' + this.isGridVisible());
    var defaultFontName = this.getDefaultFontName();
    if (defaultFontName == null) {
      this.removeProperty(properties, BaseRecordedUserPreferences.DEFAULT_FONT_NAME);
    } else {
      this.setProperty(properties, BaseRecordedUserPreferences.DEFAULT_FONT_NAME, defaultFontName);
    }
    this.setProperty(properties, BaseRecordedUserPreferences.FURNITURE_VIEWED_FROM_TOP, '' + this.isFurnitureViewedFromTop());
    this.setProperty(properties, BaseRecordedUserPreferences.FURNITURE_MODEL_ICON_SIZE, '' + this.getFurnitureModelIconSize());
    this.setProperty(properties, BaseRecordedUserPreferences.ROOM_FLOOR_COLORED_OR_TEXTURED, '' + this.isRoomFloorColoredOrTextured());
    this.setProperty(properties, BaseRecordedUserPreferences.WALL_PATTERN, this.getWallPattern().getName());
    var newWallPattern = this.getNewWallPattern();
    if (newWallPattern != null) {
      this.setProperty(properties, BaseRecordedUserPreferences.NEW_WALL_PATTERN, newWallPattern.getName());
    }
    this.setProperty(properties, BaseRecordedUserPreferences.NEW_WALL_THICKNESS, '' + this.getNewWallThickness());
    this.setProperty(properties, BaseRecordedUserPreferences.NEW_WALL_HEIGHT, '' + this.getNewWallHeight());
    this.setProperty(properties, BaseRecordedUserPreferences.NEW_WALL_BASEBOARD_THICKNESS, '' + this.getNewWallBaseboardThickness());
    this.setProperty(properties, BaseRecordedUserPreferences.NEW_WALL_BASEBOARD_HEIGHT, '' + this.getNewWallBaseboardHeight());
    this.setProperty(properties, BaseRecordedUserPreferences.NEW_FLOOR_THICKNESS, '' + this.getNewFloorThickness());
    this.setProperty(properties, BaseRecordedUserPreferences.AUTO_SAVE_DELAY_FOR_RECOVERY, '' + this.getAutoSaveDelayForRecovery());
     // Write recent homes list
    var recentHomes = this.getRecentHomes();
    for (var i = 0; i < recentHomes.length && i < this.getRecentHomesMaxCount(); i++) {
      this.setProperty(properties, BaseRecordedUserPreferences.RECENT_HOMES + (i + 1), recentHomes[i]);
    }
    // Write ignored action tips
    var ignoredActionTipsKeys = Object.keys(this.ignoredActionTips);
    for (var i = 0; i < ignoredActionTipsKeys.length; i++) {
      var key = ignoredActionTipsKeys[i];
      if (this.ignoredActionTips[key]) {
        this.setProperty(properties, BaseRecordedUserPreferences.IGNORED_ACTION_TIP + (i + 1), key);
      }
    }

    if (Object.keys(this.uploadingBlobs).length > 0) {
      var preferences = this;
      // Wait blobs uploading end before trying to write preferences referencing them
      setTimeout(function() {
          preferences.write();
        }, 1000);
    } else {
      this.writtenPropertiesUpdated = false;
      this.writePreferences(properties);
    }
  }
}

/**
 * Sends user preferences stored in properties to backend.
 * @param {string, string} properties
 * @private
 */
BaseRecordedUserPreferences.prototype.writePreferences = function(properties) {
  if (this.writePreferencesUrl) {
    var preferences = this;
    if (this.writingPreferences) {
      // Avoid writing preferences twice at the same time
      setTimeout(function() {
          preferences.writePreferences(properties);
        }, 100);
    } else {
      this.writingPreferences = true;
      var jsonPreferences = JSON.stringify(properties);
      var successHandler = function() {
          if (preferences.writingObserver !== undefined
                && preferences.writingObserver.writeSucceeded) {
            preferences.writingObserver.writeSucceeded(properties);
          }
          setTimeout(function() {
              delete preferences.writingPreferences;
            }, 500);
        };
      var errorHandler = function(status, error) {
          if (preferences.writingObserver !== undefined
              && preferences.writingObserver.writeFailed) {
            preferences.writingObserver.writeFailed(properties, status, error);
          }
          setTimeout(function() {
              delete preferences.writingPreferences;
              // Retry
              preferences.writePreferences(properties);
            }, 10000);
        };
        
      if (this.writePreferencesUrl.indexOf(LocalStorageURLContent.LOCAL_STORAGE_PREFIX) === 0) {
        try {
          var key = this.writePreferencesUrl.substring(LocalStorageURLContent.LOCAL_STORAGE_PREFIX.length);
          localStorage.setItem(key, jsonPreferences);
          successHandler();
          delete preferences.writingPreferences;
        } catch (ex) {
          errorHandler(ex, ex.message);
        }
      } else if (this.writePreferencesUrl.indexOf(IndexedDBURLContent.INDEXED_DB_PREFIX) === 0) {
        var preferencesContent = new BlobURLContent(new Blob([jsonPreferences], { type: 'application/json' }));
        preferencesContent.writeBlob(this.writePreferencesUrl, "", {
            blobSaved: function(content, name) {
              URL.revokeObjectURL(preferencesContent.getURL());
              successHandler();
            },
            blobError : function(status, error) {
              URL.revokeObjectURL(preferencesContent.getURL());
              errorHandler(status, error);
            }
         });
      } else {
        var request = new XMLHttpRequest();
        var querySeparator = this.writePreferencesUrl.indexOf('?') != -1 ? '&' : '?';
        request.open("POST", this.writePreferencesUrl + querySeparator + "updateId=" + Uuids.randomUUID(), true);
        request.addEventListener('load', function (ev) {
            if (request.readyState === XMLHttpRequest.DONE) {
              if (request.status === 200) {
                successHandler();
              } else {
                errorHandler(request.status, request.responseText);
              }
            }
          });
        var errorListener = function(ev) {
            errorHandler(0, "Can't post " + preferences.writePreferencesUrl);
          };
        request.addEventListener("error", errorListener);
        request.addEventListener("timeout", errorListener);
        request.send(jsonPreferences);
      }
    }
  }
}

/**
 * Sets which action tip should be ignored.
 * @ignore
 */
BaseRecordedUserPreferences.prototype.setActionTipIgnored = function(actionKey) {
  this.ignoredActionTips[actionKey] = true;
  UserPreferences.prototype.setActionTipIgnored.call(this, actionKey);
}

/**
 * Returns whether an action tip should be ignored or not.
 * @ignore
 */
BaseRecordedUserPreferences.prototype.isActionTipIgnored = function(actionKey) {
  var ignoredActionTip = this.ignoredActionTips[actionKey];
  return ignoredActionTip === true;
}

/**
 * Resets the display flag of action tips.
 * @ignore
 */
BaseRecordedUserPreferences.prototype.resetIgnoredActionTips = function() {
  var keys = Object.keys(this.ignoredActionTips);
  for (var i = 0; i < keys.length; i++) {
    this.ignoredActionTips[keys[i]] = false;
  }
  UserPreferences.prototype.resetIgnoredActionTips.call(this);
}

/**
 * Throws an exception because these user preferences can't manage language libraries.
 * @ignore
 */
BaseRecordedUserPreferences.prototype.addLanguageLibrary = function(location) {
  throw new UnsupportedOperationError();
}

/**
 * Throws an exception because these user preferences can't manage additional language libraries.
 * @ignore
 */
BaseRecordedUserPreferences.prototype.languageLibraryExists = function(location) {
  throw new UnsupportedOperationError();
}

/**
 * Returns <code>true</code> if the furniture library at the given <code>location</code> exists.
 * @ignore
 */
BaseRecordedUserPreferences.prototype.furnitureLibraryExists = function(location) {
  throw new UnsupportedOperationError();
}

/**
 * Throws an exception because these user preferences can't manage additional furniture libraries.
 * @ignore
 */
BaseRecordedUserPreferences.prototype.addFurnitureLibrary = function(location) {
  throw new UnsupportedOperationError();
}

/**
 * Returns <code>true</code> if the textures library at the given <code>location</code> exists.
 * @ignore
 */
BaseRecordedUserPreferences.prototype.texturesLibraryExists = function(location) {
  throw new UnsupportedOperationError();
}

/**
 * Throws an exception because these user preferences can't manage additional textures libraries.
 * @ignore
 */
BaseRecordedUserPreferences.prototype.addTexturesLibrary = function(location) {
  throw new UnsupportedOperationError();
}

/**
 * Throws an exception because these user preferences don't manage additional libraries.
 * @ignore
 */
BaseRecordedUserPreferences.prototype.getLibraries = function() {
  throw new UnsupportedOperationError();
}

/**
 * Save modifiable textures to catalog.json and upload new resources.
 * @param {string, string} properties 
 * @private
 */
BaseRecordedUserPreferences.prototype.writeModifiableTexturesCatalog = function(properties) {
  if (this.writeResourceUrl && this.readResourceUrl) {
    var index = 1;
    var texturesCatalog = this.getTexturesCatalog();
    var preferences = this;
    for (var i = 0; i < texturesCatalog.getCategoriesCount(); i++) {
      var textureCategory = texturesCatalog.getCategory(i);
      for (var j = 0; j < textureCategory.getTexturesCount(); j++) {
        var catalogTexture = textureCategory.getTexture(j);
        var textureImage = catalogTexture.getImage();
        if (catalogTexture.isModifiable() 
            && textureImage instanceof URLContent) {
          this.setProperty(properties, BaseRecordedUserPreferences.TEXTURE_NAME + index, catalogTexture.getName());
          this.setProperty(properties, BaseRecordedUserPreferences.TEXTURE_CATEGORY + index, textureCategory.getName());
          this.setProperty(properties, BaseRecordedUserPreferences.TEXTURE_WIDTH + index, catalogTexture.getWidth());
          this.setProperty(properties, BaseRecordedUserPreferences.TEXTURE_HEIGHT + index, catalogTexture.getHeight());
          if (catalogTexture.getCreator() != null) {
            this.setProperty(properties, BaseRecordedUserPreferences.TEXTURE_CREATOR + index, catalogTexture.getCreator());
          } else {
            this.removeProperty(properties, BaseRecordedUserPreferences.TEXTURE_CREATOR + index);
          }
  
          if (textureImage instanceof LocalURLContent
              && (!(textureImage instanceof LocalStorageURLContent)
                  || this.writeResourceUrl.indexOf(LocalStorageURLContent.LOCAL_STORAGE_PREFIX) < 0)
              && (!(textureImage instanceof IndexedDBURLContent)
                  || this.writeResourceUrl.indexOf(IndexedDBURLContent.INDEXED_DB_PREFIX) < 0)) {
            if (!this.isSavedContentInResourceScope(textureImage)) {
              var textureImageFileName = this.uploadingBlobs[textureImage.getURL()];
              if (textureImageFileName === undefined) {
                textureImage.getBlob({
                    textureImage: textureImage, 
                    blobReady: function(blob) {
                      textureImageFileName = Uuids.randomUUID();
                      preferences.uploadingBlobs[this.textureImage.getURL()] = textureImageFileName;
                      var imageExtension = blob.type == "image/png" ? ".png" : ".jpg";
                      var loadListener = function(textureImage, fileName, textureIndex) {
                          if (!preferences.isSavedContentInResourceScope(textureImage)) {
                            var savedContent = URLContent.fromURL(
                                CoreTools.format(preferences.readResourceUrl.replace(/(%[^s])/g, "%$1"), encodeURIComponent(fileName)));
                            textureImage.setSavedContent(savedContent);
                          }
                          delete preferences.uploadingBlobs[textureImage.getURL()];
                          preferences.setProperty(properties, BaseRecordedUserPreferences.TEXTURE_IMAGE + textureIndex, textureImage.getSavedContent().getURL());
                        };
                      preferences.writeResource(textureImage, textureImageFileName + imageExtension, index, loadListener);
                    },
                    blobError: function(status, error) {
                      contentsObserver.resourcesError(status, error);
                    }
                });    
              }
            } else {
              // Always update uploading blobs map because blob may have been saved elsewhere
              delete preferences.uploadingBlobs[textureImage.getURL()];
              this.setProperty(properties, BaseRecordedUserPreferences.TEXTURE_IMAGE + index, textureImage.getSavedContent().getURL());
            }
          } else if (textureImage instanceof URLContent) {
            this.setProperty(properties, BaseRecordedUserPreferences.TEXTURE_IMAGE + index, textureImage.getURL());
          }
          index++;
        }
      }
    }
    
    // Remove obsolete keys
    for ( ; this.getProperty(properties, BaseRecordedUserPreferences.TEXTURE_NAME + index, null) != null; index++) {
      this.removeProperty(properties, BaseRecordedUserPreferences.TEXTURE_NAME + index);
      this.removeProperty(properties, BaseRecordedUserPreferences.TEXTURE_IMAGE + index);
      this.removeProperty(properties, BaseRecordedUserPreferences.TEXTURE_CATEGORY + index);
      this.removeProperty(properties, BaseRecordedUserPreferences.TEXTURE_WIDTH + index);
      this.removeProperty(properties, BaseRecordedUserPreferences.TEXTURE_HEIGHT + index);
      this.removeProperty(properties, BaseRecordedUserPreferences.TEXTURE_CREATOR + index);
    }
  }
}

/**
 * Returns <code>true</code> if the saved content of the given content exists 
 * and depends on the scope where the resources managed by preferences are saved.
 * @param {URLContent} urlContent  content
 * @private
 */
BaseRecordedUserPreferences.prototype.isSavedContentInResourceScope = function(urlContent) {
  var savedContent = urlContent.getSavedContent();
  return savedContent !== null
      && (!(savedContent instanceof IndexedDBURLContent)
          || this.writeResourceUrl.indexOf(IndexedDBURLContent.INDEXED_DB_PREFIX) < 0
          || savedContent.getURL().indexOf(this.writeResourceUrl.substring(0, this.writeResourceUrl.indexOf('?'))) === 0);
}

/**
 * @param {BlobURLContent} urlContent  blob content
 * @param {string} path unique file name of the written resource
 * @param {number} index
 * @param {function()} loadListener called when content is uploaded
 * @private
 */
BaseRecordedUserPreferences.prototype.writeResource = function(urlContent, path, index, loadListener) {
  var preferences = this;
  urlContent.writeBlob(this.writeResourceUrl, path, {
      blobSaved: function(content, name) {
        if (preferences.writingObserver !== undefined
            && preferences.writingObserver.writeSucceeded) {
          preferences.writingObserver.writeSucceeded(content.getBlob());
        }
        loadListener(content, path, index);
      },
      blobError : function(status, error) {
         if (preferences.writingObserver !== undefined
              && preferences.writingObserver.writeFailed) {
           preferences.writingObserver.writeFailed(urlContent.getBlob(), status, error);
         }
         // In case of error, wait 10s before attempting a new upload
         setTimeout(function() {
             // Check it wasn't saved elsewhere
             if (urlContent.getSavedContent() === null) {
               preferences.writeResource(urlContent, path, index, loadListener);
             } else {
               loadListener(urlContent, index);
             }
           }, 10000);
      }
    });
}
