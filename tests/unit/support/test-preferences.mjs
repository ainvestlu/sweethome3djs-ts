// Test preferences and catalogue of the ported upstream tests (tests/unit/core/upstream/): the values upstream's JUnit tests get
// from `new DefaultUserPreferences()` (Java), so that the expected values of the ports stay upstream's. Each function takes the
// page returned by loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] }).
//
// Sources, all in git history (the Java was deleted from the working tree by the conversion):
//   DefaultUserPreferences.java      `git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/DefaultUserPreferences.java`, cited DUP:<line>
//   DefaultUserPreferences.properties  `git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/DefaultUserPreferences.properties`, cited DUPP:<key>
//   DefaultFurnitureCatalog.properties `git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/DefaultFurnitureCatalog.properties`, cited DFC:<id>
//   DefaultTexturesCatalog.properties  `git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/DefaultTexturesCatalog.properties`, cited DTC:<id>
//
//   javaDefaultPreferences(page)   a UserPreferences whose values are the ones of Java's DefaultUserPreferences in English (the
//                                  default locale of the ports that do not name one) and whose localized strings are their keys
//   javaCatalog(page)              a FurnitureCatalog with the pieces the ports use, Java's dimensions
//   javaCatalogPiece(page, catalog, name)  one piece of that catalogue, by name
//   javaTexturesCatalog(page)      a TexturesCatalog with the first texture of the first category of upstream's default catalogue
import { pageArray } from './core.mjs';

// DFC: id, name, width, depth, height (cm), the category of the piece. Pieces the ports use only. The Java catalogue sorts a
// category's pieces by name (CatalogPieceOfFurniture.compareTo / FurnitureCatalog.add), so "Bath" and "Fitted bath" are the first two
// of the first category "Bathroom" (the categories are sorted by name too: Bathroom, Bedroom, Doors and windows, Kitchen, ...).
const PIECES = [
  // DFC:9    id#9=eTeks#bath, name#9=Bath, width#9=163, depth#9=73, height#9=57, movable#9=false
  { category: 'Bathroom', name: 'Bath', width: 163, depth: 73, height: 57, movable: false },
  // DFC:45   id#45=eTeks#fittedBath, name#45=Fitted bath, width#45=178, depth#45=77, height#45=72, movable#45=false
  { category: 'Bathroom', name: 'Fitted bath', width: 178, depth: 77, height: 72, movable: false },
  // DFC:41   id#41=eTeks#texturableBox, name#41=Box, category#41=Miscellaneous, width#41=100, depth#41=100, height#41=100,
  //          movable#41=true
  { category: 'Miscellaneous', name: 'Box', width: 100, depth: 100, height: 100, movable: true },
];

export function javaCatalog(page) {
  const catalog = new page.FurnitureCatalog();
  const categories = new Map();
  const icon = new page.URLContent('test://icon.png');
  const model = new page.URLContent('test://model.obj');
  for (const { category, name, width, depth, height, movable } of PIECES) {
    if (!categories.has(category)) {
      categories.set(category, new page.FurnitureCategory(category));
    }
    // The constructor (name, icon, model, width, depth, height, elevation, movable, ...) with Java's defaults for the rest
    // (no elevation, no cut-out, no colour, no rotation, no creator, resizable, no price), as in the other suites
    catalog.add(categories.get(category), new page.CatalogPieceOfFurniture(name, icon, model, width, depth, height, 0, movable,
      null, null, null, 0, null, null, 0, 0, 1, false));
  }
  return catalog;
}

// DTC: the first category by name is "Floor" (Floor, Sky, Wall), whose first texture by name is "Beige tiles"
// DTC:16   id#16=eTeks#beigeTile, name#16=Beige tiles, width#16=20, height#16=20, creator#16=eTeks, category#16=Floor
export function javaTexturesCatalog(page) {
  const catalog = new page.TexturesCatalog();
  catalog.add(new page.TexturesCategory('Floor'),
    new page.CatalogTexture('eTeks#beigeTile', 'Beige tiles', new page.URLContent('test://beigeTile.png'), 20, 20, 'eTeks'));
  return catalog;
}

export function javaCatalogPiece(page, catalog, name) {
  for (const category of catalog.getCategories()) {
    for (const piece of category.getFurniture()) {
      if (piece.getName() === name) {
        return piece;
      }
    }
  }
  throw new Error(`the test catalogue has no piece named ${name}`);
}

export function javaDefaultPreferences(page) {
  page.Locales.setDefault('en');
  class JavaDefaultPreferences extends page.DefaultUserPreferences {
    getLocalizedString(_resourceClass, resourceKey, ...args) {
      return args.length === 0 ? resourceKey : `${resourceKey}:${args.join(',')}`;
    }
  }
  // No catalogue read (DUP:69-74 are replaced by the test catalogues above); the language is English
  const preferences = new JavaDefaultPreferences(false, 'en');
  preferences.setFurnitureCatalog(javaCatalog(page));
  preferences.setTexturesCatalog(javaTexturesCatalog(page));
  // DUPP values, set as DUP:89-122 does
  preferences.setFurnitureCatalogViewedInTree(true); // DUPP:furnitureCatalogViewedInTree=true
  preferences.setNavigationPanelVisible(true); // DUPP:navigationPanelVisible=true
  preferences.setAerialViewCenteredOnSelectionEnabled(false); // DUPP:aerialViewCenteredOnSelectionEnabled=false
  preferences.setObserverCameraSelectedAtChange(true); // DUPP:observerCameraSelectedAtChange=true
  preferences.setUnit(page.LengthUnit.CENTIMETER); // DUPP:unit=centimeter
  preferences.setRulersVisible(true); // DUPP:rulersVisible=true
  preferences.setGridVisible(true); // DUPP:gridVisible=true
  preferences.setFurnitureViewedFromTop(true); // DUPP:furnitureViewedFromTop=true
  preferences.setFurnitureModelIconSize(128); // DUPP:furnitureModelIconSize=128
  preferences.setFloorColoredOrTextured(true); // DUPP:roomFloorColoredOrTextured=true
  preferences.setNewWallThickness(7.5); // DUPP:newWallThickness=7.5
  preferences.setNewWallHeight(250); // DUPP:newHomeWallHeight=250
  preferences.setNewWallBaseboardThickness(1); // DUPP:newWallBaseboardThickness=1
  preferences.setNewWallBaseboardHeight(7); // DUPP:newWallBaseboardHeight=7
  preferences.setNewFloorThickness(12); // DUPP:newFloorThickness=12
  preferences.setCheckUpdatesEnabled(true); // DUPP:checkUpdatesEnabled=true
  preferences.setAutoSaveDelayForRecovery(600000); // DUPP:autoSaveDelayForRecovery=600000
  preferences.setValueAddedTaxEnabled(false); // DUPP:valueAddedTaxEnabled=false
  // DUPP:wallPattern=hatchUp: the patterns catalogue is the JS DefaultUserPreferences' (the eight patterns of DUP:78-85)
  preferences.setWallPattern(preferences.getPatternsCatalog().getPattern('hatchUp'));
  preferences.setNewWallPattern(preferences.getPatternsCatalog().getPattern('hatchUp'));
  preferences.setAutoCompletionStrings('LevelName',
    pageArray(page, ['Basement', 'Ground floor', '1st floor', '2nd floor', '3rd floor'])); // DUPP:autoCompletionStrings#LevelName
  preferences.setAutoCompletionStrings('RoomName',
    pageArray(page, ['Bathroom', 'Bedroom', 'Kitchen', 'Living room'])); // DUPP:autoCompletionStrings#RoomName
  return preferences;
}
