/*
 * Converted from Sweet Home 3D JS 7.5.2's SweetHome3DJSApplication.js (AutoRecoveryManager) on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * Manager able to automatically save open homes in the recovery database with a timer, and to offer them back at the next opening.
 * The delay between two automatic save operations is specified by
 * {@link UserPreferences#getAutoSaveDelayForRecovery() auto save delay for recovery} property.
 * Java's manager runs every save and every delete of a recovered home on one single thread executor (AutoRecoveryManager.java at bb90e71:85-91, :108-121, :265-273):
 * <code>runInTurn</code> keeps that order (defect 850). What differs from the base page (plan 6, Task 8):
 * <ul>
 * <li>the question is an in-page dialog (<code>Dialogs.ask</code>), never the browser's <code>confirm</code> or <code>alert</code> (ruling P6-D);</li>
 * <li>the record of a home is named by <code>keys</code>: for a design of a backend <code>design-&lt;id&gt;</code> (the work of another design is never offered), else the
 * home's name as before;</li>
 * <li>for a backend (<code>files</code>) the work is kept with the file it started from and the time it was kept (the properties of {@link RecoveryModel}, on the copy
 * that is written, never on the home), and a recovered home saves from that file;</li>
 * <li><code>keepNow</code> keeps the modified homes at once, which a login that ended asks (the work is never lost, Review Focus 1).</li>
 * </ul>
 * Tested by tests/unit/page/AutoRecoveryManager.test.mjs.
 * @param application the application whose homes are kept
 * @param options how records are named, the dialogs, and what a backend adds
 * @author Emmanuel Puybaret
 */
class AutoRecoveryManager {
    /** The delay after which the copy of a home saved meanwhile is deleted: the user may be traversing quickly the undo/redo pile. */
    private static readonly DELETE_DELAY: number = 1000;
    /** An automatic save is skipped when the last one is more recent than this. */
    private static readonly MIN_SAVE_INTERVAL: number = 5000;

    public readonly application: AutoRecoveryManager.Application;
    /** The recovery store; replaced by a test. */
    public autoSaveRecorder: AutoRecoveryManager.Store;
    /** The keys of the records that exist or may exist for the homes of the page. */
    public readonly recoveredKeys: string[] = [];
    private readonly keys: RecoveryModel.Keys;
    private readonly dialogs: AutoRecoveryManager.Dialogs;
    private readonly silent: boolean;
    private readonly files: AutoRecoveryManager.Files | undefined;
    private readonly recovered: ((older: boolean, currentFile: number | null) => void) | undefined;
    private readonly databaseUrlBase: string;
    /** The operations on the recovery store waiting for their turn (<code>runInTurn</code>). */
    private readonly waitingTasks: ((next: () => void) => void)[] = [];
    private taskRunning: boolean = false;
    private lastAutoSaveTime: number;
    private timerIntervalId: number | null = null;
    private readonly homeModificationListener: Home.Listener;
    private readonly homeNameModificationListener: Home.Listener;
    private readonly homesListener: CollectionListener<Home | null>;

    public constructor(application: AutoRecoveryManager.Application, options: AutoRecoveryManager.Options) {
        this.application = application;
        this.keys = options.keys;
        this.dialogs = options.dialogs;
        this.silent = options.silent === true;
        this.files = options.files;
        this.recovered = options.recovered;
        const database = options.database !== undefined ? options.database : "SweetHome3DJS";
        const objectStore = options.objectStore !== undefined ? options.objectStore : "Recovery";
        this.databaseUrlBase = "indexeddb://" + database + "/" + objectStore;
        this.autoSaveRecorder = new AutoRecoveryManager.Recorder(this.databaseUrlBase, application);

        this.homeModificationListener = (ev: PropertyChangeEvent): void => {
            const home = ev.getSource() as Home;
            if (!home.isModified()) {
                home.removePropertyChangeListener("MODIFIED", this.homeModificationListener);
                // Delete auto saved in 1s in case user was traversing quickly the undo/redo pile
                setTimeout((): void => {
                    if (!home.isModified()) {
                        this.deleteRecoveredHome(this.keys.keyOf(home.getName()));
                    }
                    home.addPropertyChangeListener("MODIFIED", this.homeModificationListener);
                }, AutoRecoveryManager.DELETE_DELAY);
            }
        };
        this.homeNameModificationListener = (ev: PropertyChangeEvent): void => {
            const oldKey = this.keys.keyOf(ev.getOldValue() as string | null);
            const newKey = this.keys.keyOf(ev.getNewValue() as string | null);
            if (oldKey === newKey) {
                // a design is kept under the same key whatever its name
                return;
            }
            this.forgetKey(oldKey);
            if (!(ev.getSource() as Home).isRecovered()) {
                this.deleteRecoveredHome(oldKey);
            }
            if (newKey != null) {
                this.recoveredKeys.push(newKey);
            }
        };
        this.homesListener = (ev: CollectionEvent<Home | null>): void => {
            const home = ev.getItem();
            if (home == null) {
                return;
            }
            if (ev.getType() === CollectionEvent.Type.ADD) {
                this.homeAdded(home);
            } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                const key = this.keys.keyOf(home.getName());
                if (key != null && this.recoveredKeys.indexOf(key) >= 0) {
                    this.forgetKey(key);
                    this.deleteRecoveredHome(key);
                }
                home.removePropertyChangeListener("MODIFIED", this.homeModificationListener);
            }
        };
        application.addHomesListener(this.homesListener);

        this.lastAutoSaveTime = Date.now();
        application.getUserPreferences().addPropertyChangeListener("AUTO_SAVE_DELAY_FOR_RECOVERY", (): void => {
            this.restartTimer();
        });
        this.restartTimer();
    }

    /**
     * Lists the records in its turn, after the operations asked before it: a copy of the same name still being written, then deleted, is gone by then (defect 850);
     * then offers the home its record, or starts to follow it.
     */
    private homeAdded(home: Home): void {
        this.runInTurn((next: () => void): void => {
            if (this.application.getHomes().indexOf(home) < 0) {
                // Closed before its turn: nothing to recover or to save for it
                next();
                return;
            }
            this.autoSaveRecorder.getAvailableHomes({
                availableHomes: (names: string[]): void => {
                    const key = this.keys.keyOf(home.getName());
                    if (key != null) {
                        this.recoveredKeys.push(key);
                    }
                    const found = RecoveryModel.find(names, this.keys, home.getName());
                    if (found == null) {
                        this.follow(home);
                        next();
                    } else {
                        this.offer(home, found, next);
                    }
                },
                homesError: (status: unknown, error: string): void => {
                    console.log("Couldn't retrieve homes from database : " + String(status) + " " + error);
                    next();
                }
            });
        });
    }

    /**
     * Reads the record <code>found</code> of <code>home</code> and asks whether it replaces the home (it does without a question when the configuration is silent).
     * What the person is told is what the record says: when it was kept and whether it started from an older file than the stored one.
     */
    private offer(home: Home, found: string, next: () => void): void {
        this.autoSaveRecorder.readHome(found, {
            homeLoaded: (replacing: Home): void => {
                const startedFrom = RecoveryModel.startedFromOf(replacing.getProperty(RecoveryModel.STARTED_FROM));
                const savedAt = RecoveryModel.savedAtOf(replacing.getProperty(RecoveryModel.SAVED_AT));
                // The bookkeeping is on the written copies only: the home itself, which a save sends to the backend, never carries it
                replacing.setProperty(RecoveryModel.STARTED_FROM, null);
                replacing.setProperty(RecoveryModel.SAVED_AT, null);
                const files = this.files;
                const stored = files === undefined ? null : files.getCurrentFile();
                const offer = RecoveryModel.offer(startedFrom, stored, savedAt);
                const replace = (): void => {
                    if (files !== undefined) {
                        // A recovered home saves from the file it started from: a stored file newer than that is found by the save, which is refused (409)
                        files.setCurrentFile(startedFrom);
                    }
                    this.replace(home, replacing, next);
                    if (this.recovered !== undefined) {
                        this.recovered(offer.older, stored);
                    }
                };
                if (this.silent) {
                    replace();
                    return;
                }
                const preferences = this.application.getUserPreferences();
                const texts = BackendTexts.get(preferences.getLanguage());
                // the question is the localized one of the base page; what the backend adds (the time, the older file) goes in the note
                const message = preferences.getLocalizedString("SweetHome3DJSApplication", "confirmRecoverHome");
                const notes: string[] = [];
                if (offer.time.length > 0) {
                    notes.push(BackendTexts.format(texts.recoverTime, {time: offer.time}));
                }
                if (offer.older) {
                    notes.push(texts.recoverOlder);
                }
                this.dialogs.ask(texts.recoverTitle, message, notes.join(" "), texts.recoverYes, texts.recoverNo, (yes: boolean): void => {
                    if (yes) {
                        replace();
                    } else {
                        this.forgetKey(this.keys.keyOf(home.getName()));
                        this.deleteRecoveredHome(found);
                        this.follow(home);
                        next();
                    }
                });
            },
            homeError: (error: unknown): void => {
                const preferences = this.application.getUserPreferences();
                const message = preferences.getLocalizedString("HomeController", "openError", home.getName()) + "\n" + String(error);
                console.log(message);
                this.dialogs.tell(preferences.getLocalizedString("HomePane", "error.title"), message);
                next();
            }
        });
    }

    /**
     * Puts the recovered home in place of <code>home</code>, which leaves the application with no question and no navigation.
     */
    private replace(home: Home, replacing: Home, next: () => void): void {
        this.application.removeHomesListener(this.homesListener);
        this.application.getHomeController(home).discard();
        const key = this.keys.keyOf(replacing.getName());
        replacing.setRecovered(true);
        replacing.addPropertyChangeListener("RECOVERED", (): void => {
            if (!replacing.isRecovered()) {
                this.forgetKey(this.keys.keyOf(replacing.getName()));
                this.deleteRecoveredHome(key);
                replacing.addPropertyChangeListener("MODIFIED", this.homeModificationListener);
            }
        });
        replacing.addPropertyChangeListener("NAME", this.homeNameModificationListener);
        this.application.addHome(replacing);
        this.application.addHomesListener(this.homesListener);
        next();
    }

    /** Follows the modifications of <code>home</code> and saves it in recovery now if it is modified. */
    private follow(home: Home): void {
        home.addPropertyChangeListener("MODIFIED", this.homeModificationListener);
        home.addPropertyChangeListener("NAME", this.homeNameModificationListener);
        if (home.isModified()) {
            this.saveRecoveredHomes();
            this.restartTimer();
        }
    }

    /**
     * Saves now modified document in auto recovery.
     */
    public saveRecoveredHomes(): void {
        const homes = this.application.getHomes();
        for (const home of homes) {
            if (home != null) {
                this.saveRecoveredHome(home, null);
            }
        }
        this.lastAutoSaveTime = Math.max(this.lastAutoSaveTime, Date.now());
    }

    /**
     * Keeps the modified homes in recovery now, and tells <code>done</code> once they are written (<code>true</code>) or one of them could not be (<code>false</code>).
     * What a login that ended calls before it leaves the page.
     */
    public keepNow(done: (kept: boolean) => void): void {
        const state = {waiting: 1, kept: true};
        const finished = (written: boolean): void => {
            if (!written) {
                state.kept = false;
            }
            if (--state.waiting === 0) {
                done(state.kept);
            }
        };
        for (const home of this.application.getHomes()) {
            if (home != null) {
                state.waiting++;
                this.saveRecoveredHome(home, finished);
            }
        }
        finished(true);
    }

    /**
     * Saves <code>home</code> in auto recovery in its turn (<code>runInTurn</code>), if it is still open, named and modified then, under its key then;
     * an unmodified home has its copy deleted if it is not one of the recovered homes. <code>finished</code> is told whether what had to be written was.
     */
    private saveRecoveredHome(home: Home, finished: ((written: boolean) => void) | null): void {
        this.runInTurn((next: () => void): void => {
            const key = this.keys.keyOf(home.getName());
            const end = (written: boolean): void => {
                if (finished != null) {
                    finished(written);
                }
                next();
            };
            if (this.application.getHomes().indexOf(home) < 0 || key == null) {
                end(true);
            } else if (home.isModified()) {
                this.autoSaveRecorder.writeHome(this.recordOf(home), key, {
                    homeSaved: (): void => end(true),
                    homeError: (status: unknown, error: string): void => {
                        console.log("Couldn't save home for recovery : " + String(status) + " " + error);
                        end(false);
                    }
                });
            } else {
                if (this.recoveredKeys.indexOf(key) < 0) {
                    this.deleteRecoveredHome(key);
                }
                end(true);
            }
        });
    }

    /** Returns what is written for <code>home</code>: the home, or for a backend a copy that carries the file it started from and the time it is kept. */
    private recordOf(home: Home): Home {
        const files = this.files;
        if (files === undefined) {
            return home;
        }
        const copy = home.clone();
        copy.setProperty(RecoveryModel.STARTED_FROM, RecoveryModel.startedFromValue(files.getCurrentFile()));
        copy.setProperty(RecoveryModel.SAVED_AT, RecoveryModel.savedAtValue(Date.now()));
        return copy;
    }

    /**
     * Restarts the timer that regularly saves application homes.
     */
    public restartTimer(): void {
        this.stopTimer();
        const autoSaveDelayForRecovery = this.application.getUserPreferences().getAutoSaveDelayForRecovery();
        if (autoSaveDelayForRecovery > 0) {
            const autoSaveTask = (): void => {
                if (Date.now() - this.lastAutoSaveTime > AutoRecoveryManager.MIN_SAVE_INTERVAL) {
                    this.saveRecoveredHomes();
                }
            };
            this.timerIntervalId = setInterval(autoSaveTask, autoSaveDelayForRecovery);
        }
    }

    /**
     * Stops the timer that regularly saves application homes.
     */
    public stopTimer(): void {
        if (this.timerIntervalId != null) {
            clearInterval(this.timerIntervalId);
            this.timerIntervalId = null;
        }
    }

    /**
     * Deletes the given home from the auto recovery database, in its turn (<code>runInTurn</code>): after a write of that home still under way, which would
     * otherwise store it again once deleted (defect 850). A null key has no record.
     */
    private deleteRecoveredHome(key: string | null): void {
        if (key == null) {
            return;
        }
        this.runInTurn((next: () => void): void => {
            this.autoSaveRecorder.deleteHome(key, {
                homeDeleted: (): void => {
                    if (this.recoveredKeys.length === 0) {
                        // Remove all data if no homes are left in Recovery database
                        // except if an opened home was previously recovered (saving it again will make its data necessary)
                        this.autoSaveRecorder.getAvailableHomes({
                            availableHomes: (names: string[]): void => {
                                if (names.length === 0) {
                                    this.deleteAllData(next);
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

    /** Deletes every record of the recovery database, the contents of the homes with them, and calls <code>next</code> once every deletion is over. */
    private deleteAllData(next: () => void): void {
        const dummyRecorder = new DirectHomeRecorder({
            listHomesURL: this.databaseUrlBase + "?name=.*",
            deleteHomeURL: this.databaseUrlBase + "?name=%s"
        });
        dummyRecorder.getAvailableHomes({
            availableHomes: (dataNames: string[]): void => {
                // The turn ends once every data is deleted, so that no write after it loses its contents
                let left = dataNames.length;
                const dataDeleted = (): void => {
                    if (--left === 0) {
                        next();
                    }
                };
                if (left === 0) {
                    next();
                }
                for (const dataName of dataNames) {
                    dummyRecorder.deleteHome(dataName, {homeDeleted: dataDeleted, homeError: dataDeleted});
                }
            },
            homesError: next
        });
    }

    /**
     * Runs <code>task</code> once the operations on the recovery database asked before it are over, one at a time, as Java's manager runs its saves and
     * deletes on a single thread executor (AutoRecoveryManager.java:85-91). <code>task</code> is called with the function it calls once its operation is over.
     * A write of a home is asynchronous (its contents, its zip and the home), so a delete or a listing of the homes that did not wait
     * for it would come before its end: a home deleted while it was written was stored again (defect 850).
     */
    private runInTurn(task: (next: () => void) => void): void {
        this.waitingTasks.push(task);
        if (!this.taskRunning) {
            this.runNextTask();
        }
    }

    /** Runs the first waiting task, if any. */
    private runNextTask(): void {
        const task = this.waitingTasks.shift();
        this.taskRunning = task !== undefined;
        if (task !== undefined) {
            // A task ends once, and a task that throws ends too, so that the ones after it still run
            const state = {ended: false};
            const next = (): void => {
                if (!state.ended) {
                    state.ended = true;
                    this.runNextTask();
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

    /** Removes <code>key</code> from the keys of the homes saved in recovery, if it is one of them. */
    private forgetKey(key: string | null): void {
        const index = key == null ? -1 : this.recoveredKeys.indexOf(key);
        if (index >= 0) {
            this.recoveredKeys.splice(index, 1);
        }
    }
}

namespace AutoRecoveryManager {
    /** What the manager needs of the application: its homes and their controllers, the preferences and the recorder whose reader and writer of the home's file it reuses. */
    export interface Application {
        getHomes(): (Home | null)[];
        addHome(home: Home | null): void;
        deleteHome(home: Home | null): void;
        addHomesListener(listener: CollectionListener<Home | null>): void;
        removeHomesListener(listener: CollectionListener<Home | null>): void;
        getUserPreferences(): UserPreferences;
        getHomeRecorder(): HomeRecorder;
        getHomeController(home: Home): {discard(): void};
    }

    /** The operations of the recovery store (a <code>DirectHomeRecorder</code>). */
    export type Store = Pick<DirectHomeRecorder, "readHome" | "writeHome" | "deleteHome" | "getAvailableHomes">;

    /** The in-page dialogs: a question with two answers, and a message. */
    export interface Dialogs {
        /** Asks <code>message</code> (and <code>note</code> under it when not empty) with two buttons, <code>yes</code> and <code>no</code>; closing the dialog answers no. */
        ask(title: string, message: string, note: string, yes: string, no: string, answer: (yes: boolean) => void): void;
        tell(title: string, message: string): void;
    }

    /** The file of a backend's design the work started from: what the next save starts from, which a recovered home sets back. */
    export interface Files {
        getCurrentFile(): number | null;
        setCurrentFile(file: number | null): void;
    }

    export interface Options {
        keys: RecoveryModel.Keys;
        dialogs: Dialogs;
        /** The IndexedDB database of the recovery, <code>SweetHome3DJS</code> by default. */
        database?: string;
        /** The object store of the recovery, <code>Recovery</code> by default. */
        objectStore?: string;
        /** Recovers without asking. */
        silent?: boolean;
        /** A backend's design: the work is kept with the file it started from. */
        files?: Files;
        /** Told once work has been recovered: whether it started from an older file than the stored one, and the stored file. */
        recovered?: (older: boolean, currentFile: number | null) => void;
    }

    /** What <code>HomeRecorder</code> keeps protected and the recovery recorder reuses from the application's recorder. */
    interface XmlSource {
        getHomeXMLHandler(): HomeXMLHandler;
        getHomeXMLExporter(): HomeXMLExporter;
    }

    /** The recovery recorder: it stores in the object store of IndexedDB, and reads and writes a home's XML as the application's recorder does. */
    export class Recorder extends DirectHomeRecorder {
        private readonly application: Application;

        public constructor(databaseUrlBase: string, application: Application) {
            super({
                readHomeURL: databaseUrlBase + "/content?name=%s.recovered",
                writeHomeURL: databaseUrlBase + "?keyPathField=name&contentField=content&dateField=date&name=%s.recovered",
                readResourceURL: databaseUrlBase + "/content?name=%s",
                writeResourceURL: databaseUrlBase + "?keyPathField=name&contentField=content&dateField=date&name=%s",
                listHomesURL: databaseUrlBase + "?name=(.*).recovered",
                deleteHomeURL: databaseUrlBase + "?name=%s.recovered",
                writeHomeWithWorker: true
            });
            this.application = application;
        }

        /** Reuses the XML handler of the application recorder. */
        protected override getHomeXMLHandler(): HomeXMLHandler {
            return (this.application.getHomeRecorder() as unknown as XmlSource).getHomeXMLHandler();
        }

        /** Reuses the XML exporter of the application recorder. */
        protected override getHomeXMLExporter(): HomeXMLExporter {
            return (this.application.getHomeRecorder() as unknown as XmlSource).getHomeXMLExporter();
        }
    }
}
