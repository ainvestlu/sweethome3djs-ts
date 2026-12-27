/*
 * Converted from Sweet Home 3D JS 7.5.2's SweetHome3DJSApplication.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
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

/**
 * <code>HomeApplication</code> implementation for JavaScript. With a <code>backend</code> in its configuration it is the editor of one design of that backend: its recorder is a
 * <code>BackendHomeRecorder</code>, its home controllers are <code>BackendHomeController</code>s, the lock of the design is kept by a <code>BackendSession</code>, and the user
 * preferences are those of the backend. Without it, homes are files of the user's computer (<code>LocalFileHomeController</code>).
 * @author Emmanuel Puybaret
 * @author Renaud Pawlak
 */
class SweetHome3DJSApplication extends HomeApplication {
    /** The catalogue id of the ground texture of a new home: the natural Grass of NaturalTexturesCatalog.json. */
    public static readonly NEW_HOME_GROUND_TEXTURE_ID: string = "polyhaven#leafy_grass";

    public readonly configuration: SweetHome3DJSApplication.Configuration | undefined;
    /** What keeps the unsaved work of the homes, once it is launched (<code>autoRecovery</code>). */
    public autoRecoveryManager: AutoRecoveryManager | null = null;
    /** The controllers of the homes, in the homes' order. */
    private readonly homeControllers: SweetHome3DJSApplication.Controller[] = [];
    private backend: SweetHome3DJSApplication.Backend | null = null;
    private homeRecorder: HomeRecorder | null = null;
    private computerFileRecorder: ComputerFileRecorder | null = null;
    private preferences: UserPreferences | null = null;
    private viewFactory: ViewFactory | null = null;
    private banner: BackendBanner | null = null;
    private dialogs: BackendDialogs | null = null;

    /**
     * @param configuration the URLs and services the application uses (if undefined, will use local files for testing)
     */
    public constructor(configuration?: SweetHome3DJSApplication.Configuration) {
        super();
        // The document's listeners that close the open menu or dialog and answer Enter
        DocumentListeners.install();
        this.configuration = configuration;
        this.addHomesListener((ev: CollectionEvent<Home | null>): void => {
            if (ev.getType() === CollectionEvent.Type.ADD) {
                const home = ev.getItem();
                if (home == null) {
                    throw new IllegalArgumentError("The page shows no null home");
                }
                const homeController = this.createHomeController(home);
                this.homeControllers.push(homeController);
                homeController.getView();
            } else {
                this.homeControllers.splice(ev.getIndex(), 1);
            }
        });
        if (configuration !== undefined && configuration.autoRecovery === true) {
            setTimeout((): void => {
                this.autoRecoveryManager = this.createAutoRecoveryManager(configuration);
            });
        }
    }

    public getVersion(): string {
        return "7.5.2";
    }

    public getHomeRecorder(): HomeRecorder {
        if (this.homeRecorder == null) {
            const backend = this.getBackend();
            this.homeRecorder = backend != null ? backend.recorder : new HomeRecorder(this.configuration);
        }
        return this.homeRecorder;
    }

    /**
     * Opens the design of the backend in the application: its current file (the home is named after the design), or a new home when the design has no file yet.
     * The edit lock is taken once the design is open. A login that ended goes to the backend's login page (nothing is unsaved yet), and a design that can't be read
     * opens nothing (an empty home saved over it would lose it) and says why.
     */
    public openDesign(): void {
        const backend = this.getBackend();
        if (backend == null) {
            throw new IllegalStateError("The application has no backend to open a design of");
        }
        if (backend.settings.readOnly != null) {
            // a design that cannot be saved says why from the start; no lock is taken and none is renewed (ruling P6-J)
            this.getBanner().showReadOnly(backend.settings.readOnly);
        }
        if (backend.settings.exit != null) {
            this.showExit(backend.settings.exit);
        }
        const open = (home: Home): void => {
            this.addHome(home);
            backend.session.start();
        };
        backend.recorder.readDesign(null, {
            homeLoaded: (home: Home): void => {
                open(home);
                const copy = backend.settings.copy;
                if (copy != null && backend.recorder.libraryChanges() != null) {
                    // the home is asked for at each press: one recovered or opened from the computer meanwhile has another controller
                    this.getBanner().libraryChanged(copy.base, (): void =>
                        this.withDesignController((controller: BackendHomeController): void => controller.compareWithLibrary()));
                }
            },
            noFile: (): void => {
                const home = this.createHome();
                home.setName(backend.settings.designName);
                open(home);
            },
            sessionEnded: (): void => this.getNavigator().go(backend.settings.urls.login),
            homeError: (error: Error): void => {
                console.log(error);
                FileDialogs.showOpenError(this.getUserPreferences(), backend.settings.designName, error.message);
            }
        });
    }

    /** Puts the button back to the host first in the page's tool bar, before the home's own buttons. A design that could not be opened has nothing to ask about. */
    private showExit(exit: BackendSettings.Exit): void {
        const toolBar = Dom.byId("home-pane-toolbar");
        const button = Dom.element("button", {className: "host-exit", id: "toolbar-button-HOST_EXIT", title: exit.label}, ["\u2190 " + exit.label]);
        button.addEventListener("click", (): void => {
            if (this.homeControllers.length > 0) {
                this.withDesignController((controller: BackendHomeController): void => controller.exit());
            } else {
                this.getNavigator().go(exit.url);
            }
        });
        toolBar.insertBefore(button, toolBar.firstChild);
    }

    /** Runs <code>task</code> with the controller of the design's home, if one is open. */
    private withDesignController(task: (controller: BackendHomeController) => void): void {
        if (this.homeControllers.length > 0) {
            const controller = this.homeControllers[0];
            if (controller instanceof BackendHomeController) {
                task(controller);
            }
        }
    }

    /**
     * Returns what the application keeps for the design of its backend, or <code>null</code> when it has no backend.
     */
    public getBackend(): SweetHome3DJSApplication.Backend | null {
        if (this.backend == null && this.configuration !== undefined && this.configuration.backend !== undefined) {
            this.backend = this.createBackend(this.configuration, this.configuration.backend);
        }
        return this.backend;
    }

    private createBackend(configuration: SweetHome3DJSApplication.Configuration, settings: BackendSettings): SweetHome3DJSApplication.Backend {
        const session = new BackendSession(settings, BackendSession.XHR_TRANSPORT, {
            now: (): number => Date.now(),
            setTimeout: (task: () => void, ms: number): number => window.setTimeout(task, ms),
            clearTimeout: (id: number): void => window.clearTimeout(id)
        }, this.sessionListener(), (): number | null => recorder.getCurrentFile());
        const recorder = new BackendHomeRecorder({
            writeHomeWithWorker: configuration.writeHomeWithWorker,
            compressionLevel: configuration.compressionLevel
        }, settings, session, BackendSession.XHR_TRANSPORT);
        return {settings, session, recorder};
    }

    /**
     * What the session tells the page, at once and before the next save: the banner says it, and a login that ended also asks to log in again. The unsaved work
     * stays in the page whatever is said.
     */
    private sessionListener(): BackendSessionListener {
        return {
            lockLost: (holder: string | null, since: string | null): void => this.getBanner().lockLost(holder, since),
            sessionEnded: (): void => {
                this.getBanner().sessionEnded();
                this.withDesignController((controller: BackendHomeController): void => controller.reportSessionEnded());
            },
            newerFile: (fileId: number, version: number | null): void => this.getBanner().newerFile(fileId, version),
            renewalFailed: (status: number): void => this.getBanner().renewalFailed(status),
            renewed: (): void => this.getBanner().renewed()
        };
    }

    /** Returns what leaves the page for a URL: the configuration's <code>navigator</code>, or the window's location. */
    private getNavigator(): BackendHomeController.Navigator {
        return this.configuration !== undefined && this.configuration.navigator !== undefined ? this.configuration.navigator : {
            go: (url: string): void => window.location.assign(url),
            reload: (): void => window.location.reload()
        };
    }

    /** Returns the banner of the page (why the design is read-only, a lock lost or at risk, a login that ended, work recovered), made when it is first needed. */
    private getBanner(): BackendBanner {
        if (this.banner == null) {
            this.banner = new BackendBanner(this.getUserPreferences(), Templates.named("backend-banner-template"));
        }
        return this.banner;
    }

    /** Returns the in-page dialogs of the backend contract and of the recovery question, made when first needed. */
    private getDialogs(): BackendDialogs {
        if (this.dialogs == null) {
            this.dialogs = new BackendDialogs(this.getUserPreferences(), Templates.named("backend-notice-template"), this.getNavigator(),
                Templates.named("backend-changes-template"));
        }
        return this.dialogs;
    }

    /**
     * Makes the manager that keeps the unsaved work of the homes (the recovery store of IndexedDB) and offers it back: the work of a design of a backend is kept
     * under the design's own key, with the file it started from, and is offered with its time; without a backend a home is kept under its name.
     */
    private createAutoRecoveryManager(configuration: SweetHome3DJSApplication.Configuration): AutoRecoveryManager {
        const backend = this.getBackend();
        const preferences = this.getUserPreferences();
        const options: AutoRecoveryManager.Options = {
            keys: backend != null
                ? RecoveryModel.designKeys(backend.settings.designId)
                : RecoveryModel.nameKeys(preferences.getLocalizedString("FileContentManager", "homeExtension"),
                    preferences.getLocalizedString("FileContentManager", "homeExtension2")),
            dialogs: this.getDialogs(),
            silent: configuration.silentAutoRecovery === true,
            database: configuration.autoRecoveryDatabase,
            objectStore: configuration.autoRecoveryObjectstore
        };
        if (backend != null) {
            options.files = backend.recorder;
            options.recovered = (older: boolean, currentFile: number | null): void => {
                const banner = this.getBanner();
                banner.recovered();
                if (older && currentFile != null) {
                    banner.newerFile(currentFile, null);
                }
            };
        }
        const manager = new AutoRecoveryManager(this, options);
        // A tab that is closed is hidden first: the unsaved work is kept at that moment, not at the next timer (defect 869)
        document.addEventListener("visibilitychange", (): void => {
            if (RecoveryModel.keepWhenHidden(document.visibilityState, this.getHomes())) {
                manager.keepNow((): void => {});
            }
        });
        return manager;
    }

    /**
     * Returns the recorder of the files exchanged with the user's computer (Open from computer, Save to computer), whatever the
     * recorder of the application is: it reads a home from a file's URL and writes a home with all its contents in one zip.
     */
    public getComputerFileRecorder(): ComputerFileRecorder {
        if (this.computerFileRecorder == null) {
            const backend = this.getBackend();
            // Reads only homes whose contents are inside the file or in the page's own catalogue resources (ComputerFileHomeXMLHandler)
            this.computerFileRecorder = new ComputerFileRecorder({
                writeHomeWithWorker: true,
                compressionLevel: this.configuration !== undefined && this.configuration.compressionLevel !== undefined ? this.configuration.compressionLevel : 5,
                includeAllContent: true
            }, new URL("lib/resources/", document.baseURI).href, backend == null ? null : new URL(backend.recorder.resourceUrl(""), document.baseURI).href);
        }
        return this.computerFileRecorder;
    }

    public getUserPreferences(): UserPreferences {
        if (this.preferences == null) {
            this.preferences = this.createUserPreferences();
        }
        return this.preferences;
    }

    private createUserPreferences(): UserPreferences {
        if (this.configuration === undefined) {
            return new DefaultUserPreferences();
        }
        const backend = this.getBackend();
        if (backend == null) {
            return new RecordedUserPreferences(this.configuration);
        }
        // The preferences live in the backend, their images and models are stored as its resources by their content (the answered name is what they read back by)
        const urls = backend.settings.urls;
        return new RecordedUserPreferences(Object.assign(Object.assign({}, this.configuration), {
            readPreferencesURL: urls.preferences,
            writePreferencesURL: urls.preferences,
            writeResourceURL: urls.resources,
            readResourceURL: backend.recorder.resourceUrl("%s"),
            requestHeaders: backend.session.headers(),
            resourceStore: backend.recorder
        }));
    }

    public createHome(): Home {
        const home = super.createHome();
        // A new home is at latitude 0, longitude 0, in UTC (the owner's request T4-E): the place is set in the bar's location panel. The core's Compass keeps Java's
        // default (Greenwich), and a home opened from a file keeps its own compass
        const compass = home.getCompass();
        compass.setLatitude(0);
        compass.setLongitude(0);
        compass.setTimeZone("UTC");
        this.growGround(home);
        // A new home grows a garden of grass and flowers (no trees or bushes, ruling GW-1): normal density and a seed of its own (the vegetation design, section 2,
        // ruling V-C); setting the property does not mark the home modified
        VegetationLayout.write(home, {density: "normal", seed: VegetationLayout.newSeed(Math.random), woody: false});
        if (this.configuration !== undefined && this.configuration.defaultHomeName !== undefined) {
            home.setName(this.configuration.defaultHomeName);
        }
        return home;
    }

    /**
     * Gives a new home the natural Grass texture as its ground (the lighting design, section 10, ruling L-O), found by its id in the textures catalogue (ruling P-F22): without it
     * the ground keeps its colour. The page makes its first home before the preferences, and the catalogues with them, are read: that home gets the Grass when it is added to
     * the catalogue, if its ground still has no texture and it is not modified.
     */
    private growGround(home: Home): void {
        const environment = home.getEnvironment();
        const texturesCatalog = this.getUserPreferences().getTexturesCatalog();
        const grass = SweetHome3DJSApplication.findTexture(texturesCatalog, SweetHome3DJSApplication.NEW_HOME_GROUND_TEXTURE_ID);
        if (grass != null) {
            environment.setGroundTexture(new HomeTexture(grass));
            return;
        }
        const grassListener = (ev: CollectionEvent<CatalogTexture>): void => {
            const texture = ev.getItem();
            if (ev.getType() === CollectionEvent.Type.ADD && texture.getId() === SweetHome3DJSApplication.NEW_HOME_GROUND_TEXTURE_ID) {
                texturesCatalog.removeTexturesListener(grassListener);
                if (environment.getGroundTexture() == null && !home.isModified()) {
                    environment.setGroundTexture(new HomeTexture(texture));
                }
            }
        };
        texturesCatalog.addTexturesListener(grassListener);
    }

    /** Returns the texture of <code>catalog</code> whose id is <code>id</code>, or <code>null</code>. */
    private static findTexture(catalog: TexturesCatalog, id: string): CatalogTexture | null {
        for (const category of catalog.getCategories()) {
            for (const texture of category.getTextures()) {
                if (texture.getId() === id) {
                    return texture;
                }
            }
        }
        return null;
    }

    /** Returns the view factory which will create the views associated to their controllers. */
    public getViewFactory(): ViewFactory {
        if (this.viewFactory == null) {
            const backend = this.getBackend();
            const tabs = backend == null ? null : backend.settings.catalogTabs;
            this.viewFactory = tabs == null ? new JSViewFactory() : new JSViewFactory(tabs);
        }
        return this.viewFactory;
    }

    /** Creates the controller of the given <code>home</code>. */
    private createHomeController(home: Home): SweetHome3DJSApplication.Controller {
        const backend = this.getBackend();
        if (backend == null) {
            return new LocalFileHomeController(home, this, this.getViewFactory(), this.configuration !== undefined ? this.configuration.defaultHomeName : undefined);
        }
        return new BackendHomeController(home, this, this.getViewFactory(), backend.recorder, backend.settings, this.getNavigator(), this.getDialogs(),
            (): HomeRecorder => this.getComputerFileRecorder(),
            (done: (kept: boolean) => void): void => {
                // the unsaved work goes to the recovery store now (a login that ended): with no manager nothing can be kept
                if (this.autoRecoveryManager == null) {
                    done(false);
                } else {
                    this.autoRecoveryManager.keepNow(done);
                }
            });
    }

    /** Returns the controller of the given <code>home</code>, one of the homes of the application. */
    public getHomeController(home: Home): SweetHome3DJSApplication.Controller {
        const index = this.getHomes().indexOf(home);
        if (index === -1) {
            throw new IllegalArgumentError("The home is not one of the application");
        }
        return this.homeControllers[index];
    }
}

namespace SweetHome3DJSApplication {
    /** The URLs and services of the application, those of its recorder and of its user preferences included. */
    export interface Configuration extends HomeRecorderConfiguration, RecordedUserPreferencesConfiguration {
        /** The settings the page's editor-config block gives (<code>BackendSettings.read</code>): they make the application the editor of one design of a backend. */
        backend?: BackendSettings;
        /** What leaves the page (the window's location by default). */
        navigator?: BackendHomeController.Navigator;
        /** Keeps the unsaved work of the homes in the browser, and offers it back. */
        autoRecovery?: boolean;
        autoRecoveryDatabase?: string;
        autoRecoveryObjectstore?: string;
        /** Recovers without asking. */
        silentAutoRecovery?: boolean;
        /** The name of a new home. */
        defaultHomeName?: string;
        /** The language the host names ("es", "pt_BR"), which the page starts in unless the person's preferences hold another; the browser's by default (<code>EditorBootstrap.start</code>). */
        language?: string;
    }

    /** What the application keeps for the design of its backend. */
    export interface Backend {
        settings: BackendSettings;
        /** Holds the edit lock. */
        session: BackendSession;
        /** Reads and saves the design. */
        recorder: BackendHomeRecorder;
    }

    export type Controller = LocalFileHomeController | BackendHomeController;
}
