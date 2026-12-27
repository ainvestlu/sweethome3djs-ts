/*
 * BackendHomeController.ts
 *
 * Written for sweethome3djs-ts (2026-12-24, docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, Task 7, no Java original): the home controller of a design opened from a
 * backend. It replaces the upstream page's DirectRecordingHomeController (its prompt for a name, its list of homes and its delete question are gone, ruling P6-E); Open from
 * computer, Save to computer and the CSV export are that controller's, ported. Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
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
 * What the page adds to a home it opened from a file of the computer: the file's name, without its extension, which the downloads of the home suggest (the e2e specs read it as
 * a property of the home). A merged declaration, so that no cast is needed.
 */
interface Home {
    suggestedName?: string;
}

/**
 * The controller of the home of a design: Save posts the design to its backend, Save as makes a new design of it (when the user may), New home and Open leave for the
 * backend's list of designs (after the save question), and a read-only design cannot be saved (the editing is not blocked, and Save to computer keeps the work).
 * What goes wrong in a save is told in a message and never loses the work: the home stays modified. Tested by tests/unit/page/BackendHomeController.test.mjs
 * (the dialogs and the file chooser are the e2e suite's).
 */
class BackendHomeController extends HomeController {
    private readonly backendHome: Home;
    private readonly backendApplication: HomeApplication;
    private readonly backendRecorder: BackendHomeRecorder;
    private readonly backendSettings: BackendSettings;
    private readonly backendNavigator: BackendHomeController.Navigator;
    private readonly backendDialogs: BackendDialogs;
    private readonly computerFileRecorder: () => HomeRecorder;
    private readonly keepWork: (done: (kept: boolean) => void) => void;
    private adjustedView: HomeView | null = null;

    /**
     * @param navigator leaves the page for a URL (<code>window.location.assign</code> in the page)
     * @param dialogs the dialogs of a save the backend refuses and of a login that ended
     * @param computerFileRecorder the recorder of the files of the user's computer (the application's)
     * @param keepWork keeps the unsaved work in this browser's recovery store and tells whether it did (the application's <code>AutoRecoveryManager.keepNow</code>); without it nothing can be kept
     */
    public constructor(home: Home, application: HomeApplication, viewFactory: ViewFactory, recorder: BackendHomeRecorder, settings: BackendSettings,
                       navigator: BackendHomeController.Navigator, dialogs: BackendDialogs, computerFileRecorder?: () => HomeRecorder,
                       keepWork?: (done: (kept: boolean) => void) => void) {
        super(BackendHomeController.named(home, settings), application, viewFactory);
        this.backendHome = home;
        this.backendApplication = application;
        this.backendRecorder = recorder;
        this.backendSettings = settings;
        this.backendNavigator = navigator;
        this.backendDialogs = dialogs;
        this.keepWork = keepWork === undefined ? (done: (kept: boolean) => void): void => done(false) : keepWork;
        this.computerFileRecorder = computerFileRecorder === undefined ? (): HomeRecorder => {
            throw new IllegalStateError("BackendHomeController: no recorder of computer files");
        } : computerFileRecorder;
    }

    /** The home, named after its design (the name the backend gives it is what the title, the recent homes and a download show). */
    private static named(home: Home, settings: BackendSettings): Home {
        if (home.getName() !== settings.designName) {
            home.setName(settings.designName);
        }
        return home;
    }

    /**
     * Returns the view, with Save and Save as disabled for a read-only design and Save as disabled for a user who may not make designs.
     */
    public getView(): HomeView {
        const view = super.getView();
        if (this.adjustedView !== view) {
            this.adjustedView = view;
            const readOnly = this.backendSettings.readOnly != null;
            if (readOnly) {
                view.setEnabled(HomeView.ActionType.SAVE, false);
            }
            if (readOnly || !this.backendSettings.canCreate || this.backendSettings.urls.promote == null) {
                view.setEnabled(HomeView.ActionType.SAVE_AS, false);
            }
        }
        return view;
    }

    /**
     * Leaves for the backend's list of designs after the save question: a modified home asks Save, Do not save or Cancel, and Cancel stays.
     */
    public newHome(): void {
        this.askToSave((): void => this.backendNavigator.go(this.backendSettings.urls.list));
    }

    /**
     * Leaves for the backend's list of designs, whose links open a design: the same as {@link #newHome()}.
     */
    public open(): void {
        this.askToSave((): void => this.backendNavigator.go(this.backendSettings.urls.list));
    }

    /**
     * Leaves for the backend's list of designs (the editor has no other place to go) after the save question.
     */
    public close(): void {
        this.askToSave((): void => this.backendNavigator.go(this.backendSettings.urls.list));
    }

    /**
     * Saves the design: the home goes to the backend, and is marked saved when the backend has it. A read-only design is not saved (its action is disabled).
     * The first save of a copy that follows its library design separates it, so it is asked about: No saves nothing.
     * @param postSaveTask what to do once the home is saved (never after a failure)
     */
    public save(postSaveTask?: () => void): void {
        if (this.backendSettings.readOnly != null) {
            return;
        }
        const copy = this.backendSettings.copy;
        if (copy != null && copy.following) {
            const texts = this.texts();
            this.backendDialogs.ask(texts.detachTitle, texts.detachMessage, "", texts.detachYes, texts.keepEditing, (yes: boolean): void => {
                if (yes) {
                    this.write(postSaveTask);
                }
            });
        } else {
            this.write(postSaveTask);
        }
    }

    private write(postSaveTask?: () => void): void {
        this.during(this.texts().saving, (done: BackendHomeController.Done): AbortableOperation => this.backendRecorder.writeDesign(this.backendHome,
            Object.assign({homeSaved: (): void => done((): void => {
                this.markSaved();
                if (postSaveTask !== undefined) {
                    postSaveTask();
                }
            })}, this.failures(done))));
    }

    /** The backend has the work of this page. */
    private markSaved(): void {
        const home = this.backendHome;
        // kept in the settings, which outlive this controller (a home opened from the computer gets another one)
        if (this.backendSettings.copy != null) {
            this.backendSettings.copy.following = false;
        }
        home.setModified(false);
        home.setRecovered(false);
        // saved, the home is the design: the file it was opened from no longer names its downloads
        home.suggestedName = undefined;
    }

    /**
     * Compares this copy, with its unsaved work, with the changes of its library design since the version it was made from, and offers to take them one by one (nothing for
     * a design with no such changes).
     */
    public compareWithLibrary(): void {
        const comparing = this.backendRecorder.libraryChanges();
        if (comparing != null) {
            this.compare(comparing);
        }
    }

    /** Shows the changes between the two files, then saves this home with the ticked ones and loads the page again: what it shows is then what was saved. */
    private compare(comparing: BackendHomeRecorder.Comparing): void {
        this.during(this.texts().comparing, (done: BackendHomeController.Done): AbortableOperation => this.backendRecorder.compare(comparing, this.backendHome,
            Object.assign({compared: (comparison: HomeComparison): void => done((): void => this.backendDialogs.showChanges(comparison, (ticks: string[]): void =>
                this.during(this.texts().saving, (saved: BackendHomeController.Done): AbortableOperation => this.backendRecorder.writeMerged(comparing, comparison, ticks,
                    Object.assign({homeSaved: (): void => saved((): void => {
                        this.markSaved();
                        this.backendNavigator.reload();
                    })}, this.failures(saved))))))}, this.failures(done))));
    }

    private texts(): BackendTexts.Texts {
        return BackendTexts.get(this.backendApplication.getUserPreferences().getLanguage());
    }

    /** Runs an operation under a dialog that says <code>message</code> and can cancel it; <code>start</code> is given what closes that dialog and then tells the outcome. */
    private during(message: string, start: (done: BackendHomeController.Done) => AbortableOperation): void {
        const progress = {operation: null as AbortableOperation | null};
        const dialog = this.progressDialog(message, (): void => {
            if (progress.operation != null) {
                progress.operation.abort();
            }
        });
        progress.operation = start((tell: () => void): void => {
            progress.operation = null;
            dialog.close();
            tell();
        });
    }

    /** What every operation of the backend tells when it does not succeed. */
    private failures(done: BackendHomeController.Done): BackendHomeRecorder.Failures {
        const texts = this.texts();
        return {
            conflict: (outcome: BackendHomeRecorder.Conflict): void => done((): void => this.reportConflict(outcome)),
            sessionEnded: (): void => done((): void => this.reportSessionEnded()),
            refused: (message: string, status: number): void => done((): void => this.reportFailure(message.length > 0
                ? BackendTexts.format(texts.saveRefused, {message}) : BackendTexts.format(texts.saveFailed, {status: String(status)}))),
            failed: (message: string): void => done((): void => this.reportFailure(message))
        };
    }

    /**
     * Makes a new design of the home ("Save as") and opens its editor. The design saved here is left as it is. Disabled (and refused here) for a read-only design and for a user who may not make designs.
     */
    public saveAs(postSaveTask?: () => void): void {
        if (this.backendSettings.readOnly != null || !this.backendSettings.canCreate || this.backendSettings.urls.promote == null) {
            return;
        }
        this.during(this.texts().saving, (done: BackendHomeController.Done): AbortableOperation => this.backendRecorder.promote(this.backendHome,
            Object.assign({promoted: (editorUrl: string): void => done((): void => {
                // The page leaves for the new design's editor: a task for after the save has no page to run in
                this.backendNavigator.go(editorUrl);
            })}, this.failures(done))));
    }

    /**
     * Opens a home file chosen on the user's computer (.sh3d or .sh3x) in this design, after the save question; the opened home replaces this one, is modified, and is
     * saved to this design by Save. Cancel in the question keeps the current home and drops the file. The URL of the file lives until the page closes: a texture of the
     * file kept in Recent textures (and a later home using it) reads its image from that URL.
     */
    public openFromComputer(): void {
        ComputerFiles.chooseFile(ComputerFiles.HOME_EXTENSIONS.join(","), (file: File): void => {
            this.askToSave((): void => this.readComputerFile(file));
        });
    }

    /**
     * Downloads the home as a .sh3d file: a zip with Home.xml and every content the home uses, which Sweet Home 3D desktop opens. The backend's copy and the
     * home's name and modified state are unchanged.
     */
    public saveToComputer(): void {
        this.writeComputerFile(null);
    }

    /**
     * Downloads the furniture list of the home as a CSV file, written as Sweet Home 3D desktop's furniture export writes it (<code>ComputerFiles.furnitureCsv</code>).
     */
    public exportToCSV(): void {
        const preferences = this.backendApplication.getUserPreferences();
        const csv = ComputerFiles.furnitureCsv(this.backendHome, (columnName: string): string => {
            const key = ComputerFiles.COLUMN_TITLES[columnName];
            return ResourceAction.getLocalizedLabelText(preferences, "FurnitureTable", key === undefined ? columnName : key);
        }, preferences.getLengthUnit(), preferences.getCurrency());
        const homeName = ComputerFiles.homeNameFromFile(this.downloadFileName());
        ComputerFiles.download(new Blob([csv], {type: "text/csv;charset=utf-8"}), homeName + ".csv");
    }

    /**
     * Runs <code>task</code> at once for a home with nothing to lose, else after the question Save / Do not save / Cancel (Cancel runs nothing). For a read-only
     * design Save is Save to computer, the only place the work can go.
     */
    private askToSave(task: () => void): void {
        const home = this.backendHome;
        if (!home.isModified() && !home.isRecovered()) {
            task();
            return;
        }
        const view = this.pageView();
        view.confirmSave(home.getName(), (save: boolean): void => {
            if (!save) {
                task();
            } else if (this.backendSettings.readOnly != null) {
                this.writeComputerFile(task);
            } else {
                this.save(task);
            }
        });
    }

    /** The file name the downloads of this home suggest: the file it was opened from (a home opened from the computer is named after the design, but the file's name is the better suggestion), else the home's name. */
    private downloadFileName(): string {
        const suggested = this.suggestedName();
        return ComputerFiles.homeFileName(suggested === undefined ? this.backendHome.getName() : null, undefined, suggested);
    }

    /** The name of the file this home was opened from, if it was (<code>suggestedName</code>, set by the page), else undefined. */
    private suggestedName(): string | undefined {
        return this.backendHome.suggestedName;
    }

    /**
     * Reads <code>file</code> and puts its home in place of this one.
     */
    private readComputerFile(file: File): void {
        const preferences = this.backendApplication.getUserPreferences();
        const progress = this.progressDialog(preferences.getLocalizedString("HomeController", "openMessage"), null);
        const cancel = progress.findElement(".dialog-cancel-button");
        if (cancel != null) {
            cancel.style.display = "none";
        }
        const fileURL = URL.createObjectURL(file);
        setTimeout((): void => {
            this.computerFileRecorder().readHome(fileURL, {
                homeLoaded: (home: Home): void => {
                    // fileURL is never revoked here, not even when this home closes: its models and images are read from that file when they are used and saved, and a
                    // texture of it kept in Recent textures (jar:blob:<fileURL>!/N, session-wide preferences) is used by later homes
                    home.setName(this.backendSettings.designName);
                    // the name of the file, which the downloads of this home suggest
                    home.suggestedName = ComputerFiles.homeNameFromFile(file.name);
                    this.discard();
                    progress.close();
                    this.backendApplication.addHome(home);
                    home.setModified(true);
                },
                homeError: (error: unknown): void => {
                    // The home never opened: no texture or model of it was handed to anything that outlives it
                    URL.revokeObjectURL(fileURL);
                    progress.close();
                    console.log(error);
                    // The file name and the error come from the file: they are shown as text
                    const errorDialog = this.messageDialog(preferences.getLocalizedString("HomePane", "error.title"),
                        SwingHtml.format((parameters: string[]): string => preferences.getLocalizedString("HomeController", "openError", parameters[0]), [file.name]));
                    const body = errorDialog.findElement(".dialog-body");
                    if (body != null) {
                        body.appendChild(document.createElement("br"));
                        body.appendChild(document.createTextNode(String(error)));
                    }
                    errorDialog.displayView();
                }
            });
        }, 100);
    }

    /**
     * Writes the home as a .sh3d file and gives it to the browser as a download, then runs <code>then</code> (null for nothing).
     */
    private writeComputerFile(then: (() => void) | null): void {
        const preferences = this.backendApplication.getUserPreferences();
        const fileName = this.downloadFileName();
        const progress = {operation: null as AbortableOperation | null};
        const dialog = this.progressDialog(preferences.getLocalizedString("HomeController", "saveMessage"), (): void => {
            if (progress.operation != null) {
                progress.operation.abort();
            }
        });
        // A little delay so that the dialog is displayed at once
        setTimeout((): void => {
            progress.operation = this.computerFileRecorder().writeHome(this.backendHome, fileName, {
                homeSaved: (home: Home, data: HomeZipData): void => {
                    progress.operation = null;
                    dialog.close();
                    ComputerFiles.download(BackendHomeController.blobOf(data), fileName);
                    if (then != null) {
                        then();
                    }
                },
                homeError: (status: unknown, error: string): void => {
                    progress.operation = null;
                    dialog.close();
                    console.log(String(status) + " " + error);
                    this.messageDialog(preferences.getLocalizedString("HomePane", "error.title"),
                        SwingHtml.format((parameters: string[]): string => preferences.getLocalizedString("HomeController", "saveError", parameters[0],
                            parameters[1] + "<br>" + parameters[2]), [fileName, String(status), String(error)])).displayView();
                }
            });
        }, 200);
    }

    /**
     * Removes this home from the application and disposes its view, with no question and no navigation: the home that replaces it (a file opened from the computer,
     * a home recovered in this browser) is added by the caller, and the application makes its controller.
     */
    public discard(): void {
        this.backendHome.setRecovered(false);
        this.backendApplication.deleteHome(this.backendHome);
        this.pageView().dispose();
    }

    /** The file a recorder wrote, as a blob (the recorder of computer files writes a blob; the other data types are kept for a recorder set up otherwise). */
    private static blobOf(data: HomeZipData): Blob {
        if (data instanceof Blob) {
            return data;
        }
        return new Blob([typeof data === "string" || data instanceof ArrayBuffer || data instanceof Uint8Array ? data : new Uint8Array(data)]);
    }

    private pageView(): BackendHomeController.PageView {
        const view: unknown = this.getView();
        return view as BackendHomeController.PageView;
    }

    /**
     * Tells that a save found the design taken or changed, with the ways out that keep the unsaved work (the home stays modified): take the changes of the newer file, save as a new design, when the user
     * may make one, save to the computer, or keep editing.
     */
    private reportConflict(outcome: BackendHomeRecorder.Conflict): void {
        const settings = this.backendSettings;
        const current = outcome.current;
        this.backendDialogs.showConflict(outcome, {
            compare: outcome.error === "stale" && current != null ? (): void => this.compare(this.backendRecorder.storedChanges(current)) : null,
            saveAsNew: settings.readOnly == null && settings.canCreate && settings.urls.promote != null ? (): void => this.saveAs() : null,
            saveToComputer: (): void => this.saveToComputer()
        });
    }

    /**
     * Tells that the login ended (a save, or a renewal of the lock, was answered 401 or 419): the unsaved work is kept in this browser, "Log in" goes to the backend's
     * login page, and "Save to computer" keeps it in a file. The home stays modified.
     */
    public reportSessionEnded(): void {
        this.backendDialogs.showSessionEnded(this.backendSettings.urls.login, this.keepWork, (): void => this.saveToComputer());
    }

    private reportFailure(message: string): void {
        this.messageDialog(this.texts().saveFailedTitle, message).displayView();
    }

    /** A dialog whose body is a message (shown as a label, never as markup), with the Close button of a message dialog only. */
    private messageDialog(title: string, message: string): JSDialog {
        const dialog = new JSDialog(this.backendApplication.getUserPreferences(), title, null, {size: "small"});
        dialog.setMessage(message);
        return dialog;
    }

    /** A displayed dialog that says what is being done, with a cancel button that runs <code>cancelled</code> (none when null). */
    private progressDialog(message: string, cancelled: (() => void) | null): JSDialog {
        const preferences = this.backendApplication.getUserPreferences();
        const dialog = new JSDialog(preferences, preferences.getLocalizedString("ThreadedTaskPanel", "threadedTask.title"), null,
            {size: "small", disposer: (): void => {
                if (cancelled != null) {
                    cancelled();
                }
            }});
        dialog.setMessage(message);
        const cancel = dialog.findElement(".dialog-cancel-button");
        if (cancel != null) {
            cancel.textContent = ResourceAction.getLocalizedLabelText(preferences, "ThreadedTaskPanel", "cancelButton.text");
        }
        dialog.displayView();
        return dialog;
    }
}

namespace BackendHomeController {
    /** Leaves the page for a URL (<code>window.location.assign</code> in the page, a double in the tests). */
    export interface Navigator {
        go(url: string): void;
        /** Loads the page again (<code>window.location.reload</code>). */
        reload(): void;
    }

    /** Ends the display of an operation, then runs what tells its outcome. */
    export type Done = (tell: () => void) => void;

    /** What the page's home view does that <code>HomeView</code> does not say: the save question is asked with a callback, and the view is disposed. */
    export interface PageView {
        confirmSave(homeName: string | null, saveHome: (save: boolean) => void): void;
        dispose(): void;
    }

}
