// Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>; moved out of index.html (GPL v2 or later, see its header).
// The dev page's bootstrap (it was an inline script of index.html): reads the application's configuration from the
// <script type="application/json" id="editor-config"> element, which the browser does not execute. Its "mode" is "server"
// (homes saved by the PHP scripts of this folder) or "local-file" (no server URL: Open and Save as work on files). Its optional "furnitureCatalogs" lists more
// furniture catalogues (paths from this page's folder: bin/dev-serve registers the committed Poly Haven catalogue, assets/polyhaven/PolyHavenCatalog.json, there unless
// --no-polyhaven), loaded after the default one and the garden catalogue (so the trees, shrubs and plants it carries under those categories are the only copy of their ids); the natural ground textures come after the default textures (the lighting design, section 10).
var application;
(function() {
  var urlBase = window.location.href.substring(0, window.location.href.lastIndexOf("/") + 1);
  var element = document.getElementById("editor-config");
  if (element === null) {
    throw new Error("editor-config is missing");
  }
  var editorConfig = JSON.parse(element.textContent);
  var mode = editorConfig.mode;
  if (mode !== "server" && mode !== "local-file") {
    throw new Error("editor-config: unknown mode " + mode);
  }
  var furnitureCatalogURLs = [urlBase + "lib/resources/DefaultFurnitureCatalog.json", urlBase + "lib/resources/GardenCatalog.json"];
  var furnitureCatalogs = editorConfig.furnitureCatalogs !== undefined ? editorConfig.furnitureCatalogs : [];
  if (!Array.isArray(furnitureCatalogs)) {
    throw new Error("editor-config: furnitureCatalogs is not a list");
  }
  for (var i = 0; i < furnitureCatalogs.length; i++) {
    if (typeof furnitureCatalogs[i] !== "string") {
      throw new Error("editor-config: furnitureCatalogs holds " + furnitureCatalogs[i]);
    }
    furnitureCatalogURLs.push(urlBase + furnitureCatalogs[i]);
  }
  var configuration = {
    furnitureCatalogURLs: furnitureCatalogURLs,
    furnitureResourcesURLBase: urlBase,
    texturesCatalogURLs:  [urlBase + "lib/resources/DefaultTexturesCatalog.json", urlBase + "lib/resources/NaturalTexturesCatalog.json"],
    texturesResourcesURLBase: urlBase,
    writeHomeWithWorker: true,
    compressionLevel: 5
  };
  if (mode === "local-file") {
    configuration.includeAllContent = true;
  } else {
    configuration.readHomeURL = urlBase + "data/%s.sh3x";
    configuration.writeHomeURL = urlBase + "writeData.php?path=%s.sh3x";
    configuration.writeResourceURL = urlBase + "writeData.php?path=%s";
    configuration.readResourceURL = urlBase + "data/%s";
    configuration.listHomesURL = urlBase + "listHomes.php";
    configuration.deleteHomeURL = urlBase + "deleteHome.php?home=%s";
    configuration.writePreferencesURL = urlBase + "writeData.php?path=userPreferences.json";
    configuration.readPreferencesURL = urlBase + "data/userPreferences.json";
    configuration.autoRecovery = true;
    configuration.defaultHomeName = "home-d78b0c75-7b64-4a70-a722-37c8dd6a2b81";
  }
  application = new SweetHome3DJSApplication(configuration);
  setTimeout(function() {
      application.addHome(application.createHome());
    });
})();
