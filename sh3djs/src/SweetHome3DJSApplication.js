/*
 * SweetHome3DJSApplication.js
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

// Requires SweetHome3D.js
// Requires HomeRecorder.js
// Requires UserPreferences.js
// Requires HomePane.js
// Requires JSViewFactory.js

/**
 * Creates a dialog whose body is a localized message, shown as Swing shows a label (<code>JSDialog.setMessage</code>): never as markup.
 * @param {UserPreferences} preferences
 * @param {string} title
 * @param {string} message
 * @param {Object} behavior the behavior of the <code>JSDialog</code>
 * @return {JSDialog}
 */
function createMessageDialog(preferences, title, message, behavior) {
  var dialog = new JSDialog(preferences, title, null, behavior);
  dialog.setMessage(message);
  return dialog;
}

/**
 * Creates a home controller handling savings for local files.
 * @param {Home} [home] the home controlled by this controller
 * @param {HomeApplication} [application] 
 * @param {ViewFactory} [viewFactory]
 * @constructor
 * @author Emmanuel Puybaret
 * @ignore
 */
function LocalFileHomeController(home, application, viewFactory) {
  HomeController.call(this, home, application, viewFactory);  
}
LocalFileHomeController.prototype = Object.create(HomeController.prototype);
LocalFileHomeController.prototype.constructor = LocalFileHomeController;

/**
 * Creates a new home after closing the current home.
 */
LocalFileHomeController.prototype.newHome = function() {
  var controller = this;
  var newHomeTask = function() {
      controller.close();
      controller.application.addHome(controller.application.createHome());
    };

  if (this.home.isModified() || this.home.isRecovered()) {
    this.getView().confirmSave(this.application.configuration === undefined || this.home.getName() !== this.application.configuration.defaultHomeName ? this.home.getName() : null, 
        function(save) {
          if (save) {
            controller.save(newHomeTask);
          } else {
            newHomeTask();
          } 
        });
  } else {
    newHomeTask();
  }
}

/**
 * Opens a home chosen by the user.
 */
LocalFileHomeController.prototype.open = function() {
  var controller = this;
  var openHome = function(homeName) {
      var preferences = this.application.getUserPreferences();
      var openingTaskDialog = createMessageDialog(preferences, 
          preferences.getLocalizedString("ThreadedTaskPanel", "threadedTask.title"), 
          preferences.getLocalizedString("HomeController", "openMessage"), { size: "small" });
      openingTaskDialog.findElement(".dialog-cancel-button").style = "display: none";

      var fileInput = document.createElement("input");
      fileInput.hidden = true;
      fileInput.setAttribute("type", "file");
      document.body.appendChild(fileInput);  
      fileInput.addEventListener("change", function(ev) {
          document.body.removeChild(fileInput);
          if (this.files[0]) {
            openingTaskDialog.displayView();
            var file = this.files[0];
            setTimeout(function() {
                var homeName = file.name.substring(file.name.indexOf("/") + 1);
                controller.application.getHomeRecorder().readHome(URL.createObjectURL(file), {
                    homeLoaded: function(home) {
                      // Do not set home name because file name may have been altered automatically by browser when saved
                      controller.close();
                      openingTaskDialog.close(); 
                      controller.application.addHome(home);
                    },
                    homeError: function(error) {
                      openingTaskDialog.close(); 
                      var message = preferences.
                          getLocalizedString("HomeController", "openError", homeName) + "\n" + error;
                      console.log(error);
                      alert(message);
                    }
                  });
              }, 100);
          }
        }); 
      fileInput.click();
    };

  if (this.home.isModified() || this.home.isRecovered()) {
    this.getView().confirmSave(this.application.configuration === undefined || this.home.getName() !== this.application.configuration.defaultHomeName ? this.home.getName() : null, 
        function(save) {
          if (save) {
            controller.save(openHome);
          } else {
            openHome();
          } 
        });
  } else {
    openHome();
  }
}

/**
 * Saves the home managed by this controller. If home name doesn't exist,
 * this method will act as {@link #saveAs() saveAs} method.
 * @param {function} [postSaveTask]
 */
LocalFileHomeController.prototype.save = function(postSaveTask) {
  if (this.home.getName() == null
      || (this.application.configuration !== undefined && this.home.getName() === this.application.configuration.defaultHomeName)) {
    this.saveAs(postSaveTask);
  } else {
    var preferences = this.application.getUserPreferences();
    var savingTaskDialog = createMessageDialog(preferences, 
        preferences.getLocalizedString("ThreadedTaskPanel", "threadedTask.title"), 
        preferences.getLocalizedString("HomeController", "saveMessage"), 
          { 
            size: "small", 
            disposer: function(dialog) { 
              if (dialog.writingOperation !== undefined) { 
                dialog.writingOperation.abort(); 
              } 
            } 
          });
    if (this.application.getHomeRecorder().configuration && this.application.getHomeRecorder().configuration.writeHomeWithWorker) {
      savingTaskDialog.findElement(".dialog-cancel-button").textContent = 
          ResourceAction.getLocalizedLabelText(preferences, "ThreadedTaskPanel", "cancelButton.text");
    } else {
     savingTaskDialog.findElement(".dialog-cancel-button").style = "display: none";
    }
    savingTaskDialog.displayView();
    
    var controller = this;
    var homeExtension = application.getUserPreferences().getLocalizedString("FileContentManager", "homeExtension");   // .sh3d
    var homeExtension2 = application.getUserPreferences().getLocalizedString("FileContentManager", "homeExtension2"); // .sh3x
    var homeName = controller.home.getName().replace(homeExtension, homeExtension2);
    setTimeout(function() {
        savingTaskDialog.writingOperation = controller.application.getHomeRecorder().writeHome(controller.home, homeName, {
            homeSaved: function(home, blob) {
              delete savingTaskDialog.writingOperation;
              savingTaskDialog.close(); 
              if (navigator.msSaveOrOpenBlob !== undefined) {
                navigator.msSaveOrOpenBlob(blob, homeName);
              } else {
                var downloadLink = document.createElement('a');
                downloadLink.hidden = true;
                downloadLink.setAttribute("href", URL.createObjectURL(blob));
                downloadLink.setAttribute("download", homeName);
                document.body.appendChild(downloadLink);
                downloadLink.click();
                setTimeout(function() {
                    document.body.removeChild(downloadLink);
                    URL.revokeObjectURL(downloadLink.getAttribute("href"));
                  }, 500);
              }
              home.setModified(false);
              home.setRecovered(false);
              if (postSaveTask !== undefined) {
                postSaveTask();
              }
            },
            homeError: function(status, error) {
              savingTaskDialog.close(); 
              console.log(status + " " + error);
              createMessageDialog(preferences, 
                  preferences.getLocalizedString("HomePane", "error.title"),
                  SwingHtml.format(function(parameters) {
                      return preferences.getLocalizedString("HomeController", "saveError", parameters [0], parameters [1] + "<br>" + parameters [2]);
                    }, [homeName, String(status), String(error)]),  
                 { size: "small" }).displayView(); 
            }
          });
      }, 200); // Add a little delay to ensure savingTaskDialog is displayed immediately and when no worker started
  }
}

/**
 * Saves the home managed by this controller with a different name.
 * @param {function} [postSaveTask]
 */
LocalFileHomeController.prototype.saveAs = function(postSaveTask) {
  var preferences = this.application.getUserPreferences();
  var message = preferences.getLocalizedString("AppletContentManager", "showSaveDialog.message");
  var homeName = prompt(message);
  if (homeName != null && homeName.length > 0) {
    var homeExtension2 = application.getUserPreferences().getLocalizedString("FileContentManager", "homeExtension2"); // .sh3x
    this.home.setName(homeName + (homeName.indexOf('.') < 0 ? homeExtension2 : ""));
    this.save(postSaveTask);    
  }
}

/**
 * Removes home from application homes list, with no question (what the recovery of a home does with the home it replaces).
 */
LocalFileHomeController.prototype.discard = function() {
  this.close();
}

/**
 * Removes home from application homes list.
 */
LocalFileHomeController.prototype.close = function() {
  this.home.setRecovered(false);
  this.application.deleteHome(this.home);  
  this.getView().dispose();
}


/**
 * <code>HomeApplication</code> implementation for JavaScript.
 * @param {{furnitureCatalogURLs: string[],
 *          furnitureResourcesURLBase: string,
 *          texturesCatalogURLs: string[],
 *          texturesResourcesURLBase: string,
 *          backend: BackendSettings,
 *          navigator: {go: function(string)},
 *          writePreferencesURL: string,
 *          readPreferencesURL: string,
 *          writePreferencesResourceURL: string,
 *          readPreferencesResourceURL: string,
 *          defaultUserLanguage: string,
 *          writeCacheResourceURL: string,
 *          readCacheResourceURL: string,
 *          listCacheResourcesURL: string,
 *          autoRecovery: boolean,
 *          autoRecoveryDatabase: string,
 *          autoRecoveryObjectstore: string,
 *          silentAutoRecovery: boolean,
 *          compressionLevel: number,
 *          includeAllContent: boolean,
 *          writeDataType: string,
 *          writeHomeWithWorker: boolean, 
 *          defaultHomeName: string,
 *          writingObserver: {writeStarted: Function, 
 *                            writeSucceeded: Function, 
 *                            writeFailed: Function, 
 *                            connectionFound: Function, 
 *                            connectionLost: Function}}  [configuration] 
 *              the URLs of resources and services required on server
 *              (if undefined, will use local files for testing).
 *              <code>backend</code> (the settings the page's editor-config block gives, read by <code>BackendSettings.read</code>) makes the application
 *              the editor of one design of a backend: its recorder is a <code>BackendHomeRecorder</code>, its home controllers are
 *              <code>BackendHomeController</code>s (they leave the page with <code>navigator.go</code>, <code>window.location.assign</code> by default),
 *              the lock of the design is kept by a <code>BackendSession</code>, and the user preferences are those of the backend (<code>urls.preferences</code>,
 *              their resources stored by the backend's recorder). Without it the application recorder is an instance of <code>HomeRecorder</code>.
 * @constructor
 * @author Emmanuel Puybaret
 * @author Renaud Pawlak
 */
function SweetHome3DJSApplication(configuration) {
  HomeApplication.call(this);
  this.homeControllers = [];
  this.configuration = configuration;
  var application = this;
  this.addHomesListener(function(ev) {
      if (ev.getType() == CollectionEvent.Type.ADD) {
        var homeController = application.createHomeController(ev.getItem());
        application.homeControllers.push(homeController); 
        homeController.getView();
      } else if (ev.getType() == CollectionEvent.Type.DELETE) {
        application.homeControllers.splice(ev.getIndex(), 1); 
      }
    });
    
  if (this.configuration !== undefined
      && this.configuration.autoRecovery) {
    setTimeout(function() {
        // Launch auto recovery manager
        application.autoRecoveryManager = new AutoRecoveryManager(application);
      });
  }  
}
SweetHome3DJSApplication.prototype = Object.create(HomeApplication.prototype);
SweetHome3DJSApplication.prototype.constructor = SweetHome3DJSApplication;

SweetHome3DJSApplication.prototype.getVersion = function() {
  return "7.5.2";
}

SweetHome3DJSApplication.prototype.getHomeRecorder = function() {
  if (!this.homeRecorder) {
    this.homeRecorder = this.getBackend() !== null
      ? this.getBackend().recorder
      : new HomeRecorder(this.configuration);
  }
  return this.homeRecorder;
}

/**
 * Opens the design of the backend in the application: its current file (the home is named after the design), or a new home when the design has no file yet.
 * The edit lock is taken once the design is open. A login that ended goes to the backend's login page (nothing is unsaved yet), and a design that can't be read
 * opens nothing (an empty home saved over it would lose it) and says why.
 */
SweetHome3DJSApplication.prototype.openDesign = function() {
  var application = this;
  var backend = this.getBackend();
  var preferences = this.getUserPreferences();
  var navigator = this.configuration.navigator !== undefined ? this.configuration.navigator
      : {go: function(url) { window.location.assign(url); }};
  backend.recorder.readDesign(null, {
      homeLoaded: function(home) {
        application.addHome(home);
        backend.session.start();
      },
      noFile: function() {
        var home = application.createHome();
        home.setName(backend.settings.designName);
        application.addHome(home);
        backend.session.start();
      },
      sessionEnded: function() {
        navigator.go(backend.settings.urls.login);
      },
      homeError: function(error) {
        console.log(error);
        var dialog = new JSDialog(preferences, preferences.getLocalizedString("HomePane", "error.title"), null, { size: "small" });
        dialog.setMessage(SwingHtml.format(function(parameters) {
            return preferences.getLocalizedString("HomeController", "openError", parameters [0]);
          }, [backend.settings.designName]) + "\n" + String(error.message));
        dialog.displayView();
      }
    });
}

/**
 * Returns what the application keeps for the design of its backend: the <code>settings</code>, the <code>session</code> that holds the edit lock, and the
 * <code>recorder</code> that reads and saves the design; <code>null</code> when the application has no backend.
 * @return {{settings: BackendSettings, session: BackendSession, recorder: BackendHomeRecorder}}
 */
SweetHome3DJSApplication.prototype.getBackend = function() {
  if (this.backend === undefined) {
    if (this.configuration === undefined || this.configuration.backend === undefined) {
      this.backend = null;
    } else {
      var settings = this.configuration.backend;
      var backend = {settings: settings};
      // What the session tells the page: the unsaved work stays in the page whatever it says (a save that finds the lock lost or the login ended says so by itself)
      var listener = {
          lockLost: function(holder, since) {
          },
          sessionEnded: function() {
          },
          newerFile: function(fileId) {
          },
          renewalFailed: function(status) {
          }
        };
      backend.session = new BackendSession(settings, BackendSession.XHR_TRANSPORT, {
          now: function() { return Date.now(); },
          setTimeout: function(task, ms) { return window.setTimeout(task, ms); },
          clearTimeout: function(id) { window.clearTimeout(id); }
        }, listener, function() { return backend.recorder.getCurrentFile(); });
      backend.recorder = new BackendHomeRecorder({
          writeHomeWithWorker: this.configuration.writeHomeWithWorker,
          compressionLevel: this.configuration.compressionLevel
        }, settings, backend.session, BackendSession.XHR_TRANSPORT);
      this.backend = backend;
    }
  }
  return this.backend;
}

/**
 * Returns the recorder of the files exchanged with the user's computer (Open from computer, Save to computer), whatever the
 * recorder of the application is: it reads a home from a file's URL and writes a home with all its contents in one zip.
 * @return {ComputerFileRecorder}
 */
SweetHome3DJSApplication.prototype.getComputerFileRecorder = function() {
  if (!this.computerFileRecorder) {
    // Reads only homes whose contents are inside the file or in the page's own catalogue resources (ComputerFileHomeXMLHandler)
    this.computerFileRecorder = new ComputerFileRecorder({
        writeHomeWithWorker: true,
        compressionLevel: this.configuration !== undefined && this.configuration.compressionLevel !== undefined
            ? this.configuration.compressionLevel : 5,
        includeAllContent: true
      }, new URL("lib/resources/", document.baseURI).href);
  }
  return this.computerFileRecorder;
}

SweetHome3DJSApplication.prototype.getUserPreferences = function() {
  if (this.preferences == null) {
    if (this.configuration === undefined) {
      this.preferences = new DefaultUserPreferences();
    } else if (this.getBackend() !== null) {
      // The preferences live in the backend, their images and models are stored as its resources by their content (the answered name is what they read back by)
      var backend = this.getBackend();
      var urls = backend.settings.urls;
      var preferencesConfiguration = {};
      for (var name in this.configuration) {
        if (Object.prototype.hasOwnProperty.call(this.configuration, name)) {
          preferencesConfiguration [name] = this.configuration [name];
        }
      }
      preferencesConfiguration.readPreferencesURL = urls.preferences;
      preferencesConfiguration.writePreferencesURL = urls.preferences;
      preferencesConfiguration.writeResourceURL = urls.resources;
      preferencesConfiguration.readResourceURL = backend.recorder.resourceUrl("%s");
      preferencesConfiguration.requestHeaders = backend.session.headers();
      preferencesConfiguration.resourceStore = backend.recorder;
      this.preferences = new RecordedUserPreferences(preferencesConfiguration);
    } else {
      this.preferences = new RecordedUserPreferences(this.configuration);
    }
  }
  return this.preferences;
}

SweetHome3DJSApplication.prototype.createHome = function() {
  var home = HomeApplication.prototype.createHome.call(this);
  // A new home is at latitude 0, longitude 0, in UTC (the owner's request T4-E): the place is set in the bar's location panel. The core's Compass keeps Java's
  // default (Greenwich), and a home opened from a file keeps its own compass
  var compass = home.getCompass();
  compass.setLatitude(0);
  compass.setLongitude(0);
  compass.setTimeZone("UTC");
  // Its ground is the natural Grass texture (the lighting design, section 10, ruling L-O), found by its id in the textures catalogue (ruling P-F22): without it
  // the ground keeps its colour. A home opened from a file keeps its own ground. In the server mode the page makes its first home before the preferences, and
  // the catalogues with them, are read: that home gets the Grass when it is added to the catalogue, if its ground still has no texture and it is not modified
  var texturesCatalog = this.getUserPreferences().getTexturesCatalog();
  var grass = SweetHome3DJSApplication.findTexture(texturesCatalog, SweetHome3DJSApplication.NEW_HOME_GROUND_TEXTURE_ID);
  if (grass !== null) {
    home.getEnvironment().setGroundTexture(new HomeTexture(grass));
  } else {
    var grassListener = function(ev) {
        var texture = ev.getItem();
        if (ev.getType() == CollectionEvent.Type.ADD && texture.getId() === SweetHome3DJSApplication.NEW_HOME_GROUND_TEXTURE_ID) {
          texturesCatalog.removeTexturesListener(grassListener);
          if (home.getEnvironment().getGroundTexture() === null && !home.isModified()) {
            home.getEnvironment().setGroundTexture(new HomeTexture(texture));
          }
        }
      };
    texturesCatalog.addTexturesListener(grassListener);
  }
  // A new home grows a garden of grass and flowers (no trees or bushes, ruling GW-1): normal density and a seed of its own (the vegetation design, section 2, ruling V-C); setting the property does not mark the home modified
  VegetationLayout.write(home, {density: "normal", seed: VegetationLayout.newSeed(Math.random), woody: false});
  if (this.configuration !== undefined && this.configuration.defaultHomeName !== undefined) {
    home.setName(this.configuration.defaultHomeName);
  }
  return home;
}

/**
 * The catalogue id of the ground texture of a new home: the natural Grass of NaturalTexturesCatalog.json.
 */
SweetHome3DJSApplication.NEW_HOME_GROUND_TEXTURE_ID = "polyhaven#leafy_grass";

/**
 * Returns the texture of <code>catalog</code> whose id is <code>id</code>, or <code>null</code>.
 * @param {TexturesCatalog} catalog
 * @param {string} id
 * @return {CatalogTexture}
 * @private
 */
SweetHome3DJSApplication.findTexture = function(catalog, id) {
  var categories = catalog.getCategories();
  for (var i = 0; i < categories.length; i++) {
    var textures = categories[i].getTextures();
    for (var j = 0; j < textures.length; j++) {
      if (textures[j].getId() === id) {
        return textures[j];
      }
    }
  }
  return null;
}

/**
 * Returns the view factory which will create the views associated to their controllers. 
 * @return {Object}
 */
SweetHome3DJSApplication.prototype.getViewFactory = function() {
  if (this.viewFactory == null) {
    this.viewFactory = new JSViewFactory(this);
  }
  return this.viewFactory;
}

/**
 * Create the <code>HomeController</code> which controls the given <code>home</code>.
 * @param {Home} home
 */
SweetHome3DJSApplication.prototype.createHomeController = function(home) {
  var backend = this.getBackend();
  if (backend === null) {
    return new LocalFileHomeController(home, this, this.getViewFactory());
  }
  var application = this;
  var navigator = this.configuration.navigator !== undefined ? this.configuration.navigator
      : {go: function(url) { window.location.assign(url); }};
  return new BackendHomeController(home, this, this.getViewFactory(), backend.recorder, backend.settings, navigator,
      function() { return application.getComputerFileRecorder(); });
}

/**
 * Returns the <code>HomeController</code> associated to the given <code>home</code>.
 * @return {HomeController}
 */
SweetHome3DJSApplication.prototype.getHomeController = function(home) {
  return this.homeControllers[this.getHomes().indexOf(home)];
}

/**
 * Manager able to automatically save open homes in recovery database with a timer.
 * The delay between two automatic save operations is specified by 
 * {@link UserPreferences#getAutoSaveDelayForRecovery() auto save delay for recovery}
 * property.
 * @constructor
 * @param {SweetHome3DJSApplication} application
 * @ignore
 * @author Emmanuel Puybaret
 */
function AutoRecoveryManager(application) {
  this.application = application;
  var autoRecoveryDatabase = "SweetHome3DJS";
  var autoRecoveryObjectstore = "Recovery";
  if (application.configuration.autoRecoveryDatabase !== undefined) {
    autoRecoveryDatabase = application.configuration.autoRecoveryDatabase;
  }
  if (application.configuration.autoRecoveryObjectstore !== undefined) {
    autoRecoveryObjectstore = application.configuration.autoRecoveryObjectstore;
  }
  
  var manager = this;
  this.autoRecoveryDatabaseUrlBase = "indexeddb://" + autoRecoveryDatabase + "/" + autoRecoveryObjectstore;
  // Auto recovery recorder stores data in autoRecoveryObjectstore object store of IndexedDB
  function AutoRecoveryRecorder() {
     HomeRecorder.call(this, {
        readHomeURL: manager.autoRecoveryDatabaseUrlBase + "/content?name=%s.recovered", 
        writeHomeURL: manager.autoRecoveryDatabaseUrlBase + "?keyPathField=name&contentField=content&dateField=date&name=%s.recovered", 
        readResourceURL: manager.autoRecoveryDatabaseUrlBase + "/content?name=%s",
        writeResourceURL: manager.autoRecoveryDatabaseUrlBase + "?keyPathField=name&contentField=content&dateField=date&name=%s", 
        listHomesURL: manager.autoRecoveryDatabaseUrlBase + "?name=(.*).recovered",
        deleteHomeURL: manager.autoRecoveryDatabaseUrlBase + "?name=%s.recovered",
        writeHomeWithWorker: true
      });
  }
  AutoRecoveryRecorder.prototype = Object.create(DirectHomeRecorder.prototype);
  AutoRecoveryRecorder.prototype.constructor = DirectHomeRecorder;

  // Reuse XML handler of application recorder
  AutoRecoveryRecorder.prototype.getHomeXMLHandler = function() {
    return application.getHomeRecorder().getHomeXMLHandler();
  }
  
  // Reuse XML exporter of application recorder
  AutoRecoveryRecorder.prototype.getHomeXMLExporter = function() {
    return application.getHomeRecorder().getHomeXMLExporter();
  }

  this.autoSaveRecorder = new AutoRecoveryRecorder();
  this.recoveredHomeNames = [];
  // The operations on the recovery store waiting for their turn (runInTurn)
  this.waitingTasks = [];
  this.taskRunning = false;
  var homeExtension1 = application.getUserPreferences().getLocalizedString("FileContentManager", "homeExtension");
  var homeExtension2 = application.getUserPreferences().getLocalizedString("FileContentManager", "homeExtension2");
  var homeModificationListener = function(ev) {
      var home = ev.getSource(); 
      if (!home.isModified()) {
        home.removePropertyChangeListener("MODIFIED", homeModificationListener);
        // Delete auto saved in 1s in case user was traversing quickly the undo/redo pile
        setTimeout(function() {
            if (!home.isModified()) {
              manager.deleteRecoveredHome(home.getName());
            }
            home.addPropertyChangeListener("MODIFIED", homeModificationListener);
          }, 1000);
      }
    }; 
  var homeNameModificationListener = function(ev) {
      manager.forgetHomeName(ev.getOldValue());
      if (!ev.getSource().isRecovered()) {
        manager.deleteRecoveredHome(ev.getOldValue());
      }
      manager.recoveredHomeNames.push(ev.getNewValue());
    }; 
  var homesListener = function(ev) {
      var home = ev.getItem();
      if (ev.getType() == CollectionEvent.Type.ADD) {
        // Listed in its turn, after the operations asked before it: a copy of the same name still being written, then deleted, is gone by then (defect 850)
        manager.runInTurn(function(next) {
            if (application.getHomes().indexOf(home) < 0) {
              // Closed before its turn: nothing to recover or to save for it
              next();
              return;
            }
            manager.autoSaveRecorder.getAvailableHomes({
                availableHomes: function(homeNames) {
                  if (home.getName() != null) {
                    manager.recoveredHomeNames.push(home.getName());
                  }
                  var recoveredHome = false;
                  for (var i = 0; i < homeNames.length; i++) {
                    if (home.getName() != null 
                        && this.homeNamesEqual(home.getName(), homeNames [i])) {
                      if (application.configuration.silentAutoRecovery
                          || confirm(application.getUserPreferences().getLocalizedString("SweetHome3DJSApplication", "confirmRecoverHome"))) {
                        recoveredHome = true;
                        manager.autoSaveRecorder.readHome(homeNames [i], {
                            homeLoaded: function(replacingHome) {
                              application.removeHomesListener(homesListener);
                              application.getHomeController(home).discard();
                              var homeName = replacingHome.getName();
                              replacingHome.setRecovered(true);
                              replacingHome.addPropertyChangeListener("RECOVERED", function(ev) {
                                  if (!replacingHome.isRecovered()) {
                                    manager.forgetHomeName(replacingHome.getName());
                                    manager.deleteRecoveredHome(homeName);
                                    replacingHome.addPropertyChangeListener("MODIFIED", homeModificationListener);
                                  }
                                });
                              replacingHome.addPropertyChangeListener("NAME", homeNameModificationListener);
                              application.addHome(replacingHome);
                              application.addHomesListener(homesListener);
                              next();
                            },
                            homeError: function(error) {
                              var message = application.getUserPreferences().
                                  getLocalizedString("HomeController", "openError", home.getName()) + "\n" + error; 
                              console.log(message);
                              alert(message);
                              next();
                            },
                          });
                      } else {
                        manager.forgetHomeName(home.getName());
                        manager.deleteRecoveredHome(homeNames [i]);
                      }
                      break;
                    }
                  }
              
                  if (!recoveredHome) {
                    home.addPropertyChangeListener("MODIFIED", homeModificationListener);
                    home.addPropertyChangeListener("NAME", homeNameModificationListener);
                    if (home.isModified()) {
                      manager.saveRecoveredHomes();
                      manager.restartTimer();
                    }
                    next();
                  }
                },
                homesError: function(status, error) {
                  console.log("Couldn't retrieve homes from database : " + status + " " + error); 
                  next();
                },
                homeNamesEqual: function(name1, name2) {
                  // If both names ends by a home extension
                  var name1Extension1Index = name1.indexOf(homeExtension1, name1.length - homeExtension1.length);
                  var name1Extension2Index = name1.indexOf(homeExtension2, name1.length - homeExtension2.length);
                  var name2Extension1Index = name2.indexOf(homeExtension1, name2.length - homeExtension1.length);
                  var name2Extension2Index = name2.indexOf(homeExtension2, name2.length - homeExtension2.length);
                  if ((name1Extension1Index > 0 || name1Extension2Index > 0)
                      && (name2Extension1Index > 0 || name2Extension2Index > 0)) {
                    var name1WithoutExtension = name1Extension1Index > 0 
                        ? name1.substring(0, name1Extension1Index)
                        : name1.substring(0, name1Extension2Index);
                    var name2WithoutExtension = name2Extension1Index > 0 
                        ? name2.substring(0, name2Extension1Index)
                        : name2.substring(0, name2Extension2Index);
                    return name1WithoutExtension === name2WithoutExtension;
                  } else {
                    return name1 === name2;
                  }
                }
              });
          });
      } else if (ev.getType() == CollectionEvent.Type.DELETE
                 && home.getName() != null) {
        if (manager.recoveredHomeNames.indexOf(home.getName()) >= 0) {
          manager.forgetHomeName(home.getName());
          manager.deleteRecoveredHome(home.getName());
        }
        home.removePropertyChangeListener("MODIFIED", homeModificationListener);
      }
    };
  application.addHomesListener(homesListener);
    
  this.lastAutoSaveTime = Date.now();
  application.getUserPreferences().addPropertyChangeListener("AUTO_SAVE_DELAY_FOR_RECOVERY", function(ev) {
      manager.restartTimer();
    });
  this.restartTimer();
}

/**
 * Saves now modified document in auto recovery.
 * @ignore
 */
AutoRecoveryManager.prototype.saveRecoveredHomes = function() {
  var manager = this;
  var homes = this.application.getHomes();
  for (var i = 0; i < homes.length; i++) {
    this.saveRecoveredHome(homes [i]);
  }
  this.lastAutoSaveTime = Math.max(this.lastAutoSaveTime, Date.now());
}

/**
 * Saves <code>home</code> in auto recovery in its turn (runInTurn), if it is still open, named and modified then, under its name then; 
 * an unmodified home has its copy deleted if it is not one of the recovered homes.
 * @private
 */
AutoRecoveryManager.prototype.saveRecoveredHome = function(home) {
  var manager = this;
  this.runInTurn(function(next) {
      var homeName = home.getName();
      if (manager.application.getHomes().indexOf(home) < 0 
          || homeName == null) {
        next();
      } else if (home.isModified()) {
        manager.autoSaveRecorder.writeHome(home, homeName, {
            homeSaved: function(home) {
              next();
            },
            homeError: function(status, error) {
              console.log("Couldn't save home for recovery : " + status + " " + error); 
              next();
            }
          });
      } else {
        if (manager.recoveredHomeNames.indexOf(homeName) < 0) {
          manager.deleteRecoveredHome(homeName);
        }
        next();
      }
    });
}

/**
 * Restarts the timer that regularly saves application homes.
 * @ignore
 */
AutoRecoveryManager.prototype.restartTimer = function() {
  var manager = this;
  this.stopTimer();
  var autoSaveDelayForRecovery = application.getUserPreferences().getAutoSaveDelayForRecovery();
  if (autoSaveDelayForRecovery > 0) {
    var autoSaveTask = function() {
        if (Date.now() - manager.lastAutoSaveTime > 5000) {
          manager.saveRecoveredHomes();
        }
      };
    this.timerIntervalId = setInterval(autoSaveTask, autoSaveDelayForRecovery);
  }
}

/**
 * Restarts the timer that regularly saves application homes.
 * @ignore
 */
AutoRecoveryManager.prototype.stopTimer = function() {
  if (this.timerIntervalId) {
    window.clearInterval(this.timerIntervalId);
    delete this.timerIntervalId;
  }
}

/**
 * Deletes the given home form auto recovery database, in its turn (runInTurn): after a write of that home still under way, which would 
 * otherwise store it again once deleted (defect 850).
 * @private
 */
AutoRecoveryManager.prototype.deleteRecoveredHome = function(homeName) {
  var manager = this;
  this.runInTurn(function(next) {
      manager.autoSaveRecorder.deleteHome(homeName, { 
          homeDeleted: function() {
            if (manager.recoveredHomeNames.length == 0) {
              // Remove all data if no homes are left in Recovery database
              // except if an opened home was previously recovered (saving it again will make its data necessary)
              manager.autoSaveRecorder.getAvailableHomes({
                  availableHomes: function(homeNames) {
                    if (homeNames.length === 0) {
                      var dummyRecorder = new DirectHomeRecorder({
                          listHomesURL: manager.autoRecoveryDatabaseUrlBase + "?name=.*",
                          deleteHomeURL: manager.autoRecoveryDatabaseUrlBase + "?name=%s"
                        });
                      dummyRecorder.getAvailableHomes({ 
                          availableHomes: function(dataNames) {
                            // The turn ends once every data is deleted, so that no write after it loses its contents
                            var left = dataNames.length;
                            var dataDeleted = function() {
                                if (--left === 0) {
                                  next();
                                }
                              };
                            if (left === 0) {
                              next();
                            }
                            for (var i = 0; i < dataNames.length; i++) {
                              dummyRecorder.deleteHome(dataNames [i], { homeDeleted: dataDeleted, homeError: dataDeleted });
                            }
                          },
                          homesError: next
                        });
                    } else {
                      next();
                    }
                  },
                  homesError: next
                });
            } else {
              next();
            }
          },
          homeError: next
        });
    });
}

/**
 * Runs <code>task</code> once the operations on the recovery database asked before it are over, one at a time, as Java's manager runs its saves and
 * deletes on a single thread executor (AutoRecoveryManager.java:85-91). <code>task</code> is called with the function it calls once its operation is over.
 * A write of a home is asynchronous (its contents, its zip and the home), so a delete or a listing of the homes that did not wait 
 * for it would come before its end: a home deleted while it was written was stored again (defect 850).
 * @param {function(function())} task
 * @private
 */
AutoRecoveryManager.prototype.runInTurn = function(task) {
  this.waitingTasks.push(task);
  if (!this.taskRunning) {
    this.runNextTask();
  }
}

/**
 * Runs the first waiting task, if any.
 * @private
 */
AutoRecoveryManager.prototype.runNextTask = function() {
  var manager = this;
  var task = this.waitingTasks.shift();
  this.taskRunning = task !== undefined;
  if (task !== undefined) {
    // A task ends once, and a task that throws ends too, so that the ones after it still run
    var ended = false;
    var next = function() {
        if (!ended) {
          ended = true;
          manager.runNextTask();
        }
      };
    try {
      task(next);
    } catch (ex) {
      next();
      throw ex;
    }
  }
}

/**
 * Removes <code>homeName</code> from the names of the homes saved in recovery, if it is one of them.
 * @private
 */
AutoRecoveryManager.prototype.forgetHomeName = function(homeName) {
  var index = this.recoveredHomeNames.indexOf(homeName);
  if (index >= 0) {
    this.recoveredHomeNames.splice(index, 1);
  }
}
