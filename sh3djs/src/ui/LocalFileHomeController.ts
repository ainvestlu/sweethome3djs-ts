/*
 * LocalFileHomeController.ts
 *
 * Converted from the LocalFileHomeController of Sweet Home 3D JS 7.5.2's SweetHome3DJSApplication.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md).
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's notice, for the Sweet Home 3D code this file comes from:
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
 * The home controller of a page with no backend: Open and Save as work on files of the user's computer.
 * @author Emmanuel Puybaret
 */
class LocalFileHomeController extends HomeController {
    private readonly fileHome: Home;
    private readonly fileApplication: HomeApplication;
    private readonly defaultHomeName: string | undefined;
    /** How many changes were made to the home: one made while it is being saved is not in the file. */
    private changes: number = 0;

    /**
     * @param defaultHomeName the name the application gives its new homes, if any: a home still called so was never saved
     */
    public constructor(home: Home, application: HomeApplication, viewFactory: ViewFactory, defaultHomeName?: string) {
        super(home, application, viewFactory);
        this.fileHome = home;
        this.fileApplication = application;
        this.defaultHomeName = defaultHomeName;
        this.getUndoableEditSupport().addUndoableEditListener({undoableEditHappened: (): void => {
            this.changes++;
        }});
    }

    /**
     * Creates a new home after closing the current home.
     */
    public newHome(): void {
        this.askToSave((): void => {
            this.close();
            this.fileApplication.addHome(this.fileApplication.createHome());
        });
    }

    /**
     * Opens a home chosen by the user.
     */
    public open(): void {
        this.askToSave((): void => ComputerFiles.chooseFile(ComputerFiles.HOME_EXTENSIONS.join(","), (file: File): void => this.read(file)));
    }

    /** Runs <code>task</code> at once for a home with nothing to lose, else after the question Save / Do not save / Cancel (Cancel runs nothing). */
    private askToSave(task: () => void): void {
        if (!this.fileHome.isModified() && !this.fileHome.isRecovered()) {
            task();
            return;
        }
        this.pageView().confirmSave(this.savedName(), (save: boolean): void => {
            if (save) {
                this.save(task);
            } else {
                task();
            }
        });
    }

    /** The name the home was saved under, or null for a home never saved. */
    private savedName(): string | null {
        const name = this.fileHome.getName();
        return name === this.defaultHomeName ? null : name;
    }

    private read(file: File): void {
        const preferences = this.fileApplication.getUserPreferences();
        const progress = FileDialogs.progress(preferences, preferences.getLocalizedString("HomeController", "openMessage"), null);
        const fileURL = URL.createObjectURL(file);
        setTimeout((): void => {
            this.fileApplication.getHomeRecorder().readHome(fileURL, {
                homeLoaded: (home: Home): void => {
                    // The home gets no name: the browser may have changed the file's when it was saved
                    this.close();
                    progress.close();
                    this.fileApplication.addHome(home);
                },
                homeError: (error: unknown): void => {
                    // The home never opened: nothing reads the file any more
                    URL.revokeObjectURL(fileURL);
                    progress.close();
                    console.log(error);
                    FileDialogs.showOpenError(preferences, file.name, error);
                }
            });
        }, 100);
    }

    /**
     * Saves the home managed by this controller. If home name doesn't exist,
     * this method will act as {@link #saveAs() saveAs} method.
     * @param postSaveTask what to do once the home is saved (never after a failure)
     */
    public save(postSaveTask?: () => void): void {
        const name = this.savedName();
        if (name == null) {
            this.saveAs(postSaveTask);
            return;
        }
        const preferences = this.fileApplication.getUserPreferences();
        const fileName = name.replace(preferences.getLocalizedString("FileContentManager", "homeExtension"), this.fileExtension()); // .sh3d, .sh3x
        const changes = this.changes;
        FileDialogs.download(preferences, (): HomeRecorder => this.fileApplication.getHomeRecorder(), this.fileHome, fileName, (): void => {
            if (changes === this.changes) {
                this.fileHome.setModified(false);
            }
            this.fileHome.setRecovered(false);
            if (postSaveTask !== undefined) {
                postSaveTask();
            }
        });
    }

    /**
     * Saves the home managed by this controller with a different name, which a dialog asks for.
     */
    public saveAs(postSaveTask?: () => void): void {
        const preferences = this.fileApplication.getUserPreferences();
        const input = Dom.element("input", {type: "text", name: "home-name"});
        const dialog = new JSDialog(preferences, ResourceAction.getLocalizedLabelText(preferences, "HomePane", "SAVE_AS.Name"), null, {
            size: "small",
            applier: (): void => {
                const name = input.value.trim();
                if (name !== "") {
                    this.fileHome.setName(name.indexOf(".") === -1 ? name + this.fileExtension() : name);
                    this.save(postSaveTask);
                }
            }
        });
        dialog.setMessage(preferences.getLocalizedString("AppletContentManager", "showSaveDialog.message"));
        HomeDialogs.part(dialog, ".dialog-body").appendChild(input);
        dialog.displayView();
    }

    /** The extension of the files this page writes. */
    private fileExtension(): string {
        return this.fileApplication.getUserPreferences().getLocalizedString("FileContentManager", "homeExtension2");
    }

    /**
     * Removes home from application homes list, with no question (what the recovery of a home does with the home it replaces).
     */
    public discard(): void {
        this.close();
    }

    /**
     * Removes home from application homes list.
     */
    public close(): void {
        this.fileHome.setRecovered(false);
        this.fileApplication.deleteHome(this.fileHome);
        this.pageView().dispose();
    }

    private pageView(): BackendHomeController.PageView {
        const view: unknown = this.getView();
        return view as BackendHomeController.PageView;
    }
}
