// A UserPreferences double for the controller traces of tests/unit/fixtures/level-preferences-controllers/java-output.txt: the program of
// that file's "#" lines has the same class (its Prefs): every value a controller reads is a field of .v, and every setter a controller
// calls prints a "P" line on the tracer, in the format Java's program prints it:
//   P <setter> <value>      a boolean, an int, an unquoted unit name (LengthUnit.name()), a pattern by its label, a string between quotes
//                           ('null' for null), a float as Java's Float.toString (so a double the core passes where Java passes a
//                           float prints as double(<number>))
//   P resetIgnoredActionTips
//   P addAutoCompletionString '<property>' '<string>'
// Its localized strings are their keys ("key:arg1,arg2" with format arguments), as testPreferences' are.
//
//   tracePreferences(page, t, values)   the double for the page returned by loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] })
//                                       and the tracer t (wizard-trace.mjs); values override the fields of .v
export function tracePreferences(page, t, values = {}) {
  page.Locales.setDefault('en');
  const show = (v) => (v == null ? 'null' : typeof v === 'string' ? `'${v}'` : typeof v.name === 'function' ? v.name() : t.value(v));
  class TracePreferences extends page.UserPreferences {
    constructor() {
      super();
      this.v = {
        language: 'en', unit: page.LengthUnit.CENTIMETER, currency: null, vat: false, tree: true, navigation: true, editing3D: false,
        aerial: false, observer: true, magnetism: true, rulers: true, grid: true, fromTop: true, floorColored: true, updates: false,
        languageEditable: true, font: null, iconSize: 128, wallPattern: null, newWallPattern: null, thickness: 7.5, height: 250, floor: 12,
        autoSave: 0, ...values,
      };
    }
    getLocalizedString(_resourceClass, resourceKey, ...args) {
      return args.length === 0 ? resourceKey : `${resourceKey}:${args.join(',')}`;
    }
    getLanguage() { return this.v.language; }
    getLengthUnit() { return this.v.unit; }
    getCurrency() { return this.v.currency; }
    isValueAddedTaxEnabled() { return this.v.vat; }
    isFurnitureCatalogViewedInTree() { return this.v.tree; }
    isNavigationPanelVisible() { return this.v.navigation; }
    isEditingIn3DViewEnabled() { return this.v.editing3D; }
    isAerialViewCenteredOnSelectionEnabled() { return this.v.aerial; }
    isObserverCameraSelectedAtChange() { return this.v.observer; }
    isMagnetismEnabled() { return this.v.magnetism; }
    isRulersVisible() { return this.v.rulers; }
    isGridVisible() { return this.v.grid; }
    getDefaultFontName() { return this.v.font; }
    isFurnitureViewedFromTop() { return this.v.fromTop; }
    getFurnitureModelIconSize() { return this.v.iconSize; }
    isRoomFloorColoredOrTextured() { return this.v.floorColored; }
    getWallPattern() { return this.v.wallPattern; }
    getNewWallPattern() { return this.v.newWallPattern; }
    getNewWallThickness() { return this.v.thickness; }
    getNewWallHeight() { return this.v.height; }
    getNewFloorThickness() { return this.v.floor; }
    isCheckUpdatesEnabled() { return this.v.updates; }
    getAutoSaveDelayForRecovery() { return this.v.autoSave; }
    isLanguageEditable() { return this.v.languageEditable; }
    setLanguage(v) { t.line(`P setLanguage ${show(v)}`); }
    setUnit(v) { t.line(`P setUnit ${show(v)}`); }
    setCurrency(v) { t.line(`P setCurrency ${show(v)}`); }
    setValueAddedTaxEnabled(v) { t.line(`P setValueAddedTaxEnabled ${v}`); }
    setFurnitureCatalogViewedInTree(v) { t.line(`P setFurnitureCatalogViewedInTree ${v}`); }
    setNavigationPanelVisible(v) { t.line(`P setNavigationPanelVisible ${v}`); }
    setEditingIn3DViewEnabled(v) { t.line(`P setEditingIn3DViewEnabled ${v}`); }
    setAerialViewCenteredOnSelectionEnabled(v) { t.line(`P setAerialViewCenteredOnSelectionEnabled ${v}`); }
    setObserverCameraSelectedAtChange(v) { t.line(`P setObserverCameraSelectedAtChange ${v}`); }
    setMagnetismEnabled(v) { t.line(`P setMagnetismEnabled ${v}`); }
    setRulersVisible(v) { t.line(`P setRulersVisible ${v}`); }
    setGridVisible(v) { t.line(`P setGridVisible ${v}`); }
    setDefaultFontName(v) { t.line(`P setDefaultFontName ${show(v)}`); }
    setFurnitureViewedFromTop(v) { t.line(`P setFurnitureViewedFromTop ${v}`); }
    setFurnitureModelIconSize(v) { t.line(`P setFurnitureModelIconSize ${v}`); }
    setFloorColoredOrTextured(v) { t.line(`P setFloorColoredOrTextured ${v}`); }
    setWallPattern(v) { t.line(`P setWallPattern ${show(v)}`); }
    setNewWallPattern(v) { t.line(`P setNewWallPattern ${show(v)}`); }
    setNewWallThickness(v) { t.line(`P setNewWallThickness ${t.float(v)}`); }
    setNewWallHeight(v) { t.line(`P setNewWallHeight ${t.float(v)}`); }
    setNewFloorThickness(v) { t.line(`P setNewFloorThickness ${t.float(v)}`); }
    setCheckUpdatesEnabled(v) { t.line(`P setCheckUpdatesEnabled ${v}`); }
    setAutoSaveDelayForRecovery(v) { t.line(`P setAutoSaveDelayForRecovery ${v}`); }
    resetIgnoredActionTips() { t.line('P resetIgnoredActionTips'); }
    addAutoCompletionString(property, s) { t.line(`P addAutoCompletionString ${show(property)} ${show(s)}`); }
  }
  return new TracePreferences();
}
