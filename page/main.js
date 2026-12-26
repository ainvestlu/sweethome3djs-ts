// Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>; moved out of index.html (GPL v2 or later, see its header).
// The page's bootstrap (it was an inline script of index.html): reads the application's configuration from the
// <script type="application/json" id="editor-config"> element, which the browser does not execute. Its "mode" is "backend"
// (the editor of one design of a backend: the dev mock, bin/lib/dev-backend.php, writes the "backend" settings of the design into the block it serves) or "local-file"
// (no backend: Open and Save as work on files). Its optional "furnitureCatalogs" lists more
// furniture catalogues (paths from this page's folder: bin/dev-serve registers the committed Poly Haven catalogue, assets/polyhaven/PolyHavenCatalog.json, there unless
// --no-polyhaven), loaded after the default one and the garden catalogue (so the trees, shrubs and plants it carries under those categories are the only copy of their ids); the natural ground textures come after the default textures (the lighting design, section 10).
var application;
(function() {
  // The page's files are beside it, or where its <base> says when a host serves the page at an address of its own
  var urlBase = document.baseURI.substring(0, document.baseURI.lastIndexOf("/") + 1);
  var element = document.getElementById("editor-config");
  if (element === null) {
    throw new Error("editor-config is missing");
  }
  var editorConfig = JSON.parse(element.textContent);
  var mode = editorConfig.mode;
  if (mode !== "backend" && mode !== "local-file") {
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
    // The settings are checked here (a missing or bad block stops the page, naming the member), as the backend gave them to this page's URL
    configuration.backend = BackendSettings.read(editorConfig.backend, window.location.href);
    configuration.autoRecovery = true;
  }
  application = new SweetHome3DJSApplication(configuration);
  if (mode === "backend") {
    var session = application.getBackend().session;
    // Real input (a person's pointer, wheel or key, never a script's) keeps the edit lock; a page that is left lets it go
    ["pointerdown", "wheel", "keydown"].forEach(function(type) {
        document.addEventListener(type, function(ev) {
            if (ev.isTrusted) {
              session.noteInput();
            }
          }, true);
      });
    window.addEventListener("pagehide", function() {
        session.stop();
      });
    setTimeout(function() {
        application.openDesign();
      });
  } else {
    setTimeout(function() {
        application.addHome(application.createHome());
      });
  }
})();
