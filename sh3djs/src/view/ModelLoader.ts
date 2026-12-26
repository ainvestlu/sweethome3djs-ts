/*
 * Converted from Sweet Home 3D JS 7.5.2's ModelLoader.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * ModelLoader.js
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
 * Creates an instance of a model loader.
 * @param modelExtension the extension of the entry of a zip file that the loader reads
 * @author Emmanuel Puybaret
 */
abstract class ModelLoader {
    // Constants used to follow model loading progression
    public static readonly READING_MODEL: string = "Reading model";
    public static readonly PARSING_MODEL: string = "Parsing model";
    public static readonly BUILDING_MODEL: string = "Building model";
    public static readonly BINDING_MODEL: string = "Binding model";

    private readonly modelExtension: string;
    private parserBusy: boolean;
    private waitingParsedEntries: ModelLoader.ParsedEntry[];

    public constructor(modelExtension: string) {
        this.modelExtension = modelExtension;
        this.parserBusy = false;
        this.waitingParsedEntries = [];
    }

    /**
     * Loads the 3D model from the given URL. This method is reentrant when run asynchronously.
     * @param url The URL of a zip file containing an entry with the extension given in constructor
     *            that will be loaded, the URL of the model file itself, or an URL noted as jar:url!/modelEntry where modelEntry will be loaded.
     * @param synchronous optional parameter equal to false by default
     * @param loadingModelObserver
     *            the observer containing <code>modelLoaded(model)</code>, <code>modelError(error)</code>,
     *            <code>progression(part, info, percentage)</code> methods that will be called at various phases,
     *            with <code>model<code> being an instance of <code>Node3D</code>,
     *            <code>error</code>, <code>part</code>, <code>info</code> strings
     *            and <code>percentage</code> a number.
     */
    public load(url: string, loadingModelObserver: ModelLoader.LoadingObserver): void;
    public load(url: string, synchronous: boolean, loadingModelObserver: ModelLoader.LoadingObserver): void;
    public load(url: string, synchronousOrObserver: boolean | ModelLoader.LoadingObserver, observer?: ModelLoader.LoadingObserver): void {
        let loadingModelObserver: ModelLoader.LoadingObserver;
        let synchronous: boolean;
        if (observer === undefined) {
            // 2 parameters (url, loadingModelObserver)
            loadingModelObserver = synchronousOrObserver as ModelLoader.LoadingObserver;
            synchronous = false;
        } else {
            loadingModelObserver = observer;
            synchronous = synchronousOrObserver as boolean;
        }
        let modelEntryName: string | null = null;
        if (url.indexOf("jar:") === 0) {
            const entrySeparatorIndex = url.indexOf("!/");
            modelEntryName = url.substring(entrySeparatorIndex + 2);
            url = url.substring(4, entrySeparatorIndex);
        }

        loadingModelObserver.progression(ModelLoader.READING_MODEL, url, 0);
        const zipUrl = url;
        const reportError = (error: unknown): void => {
            if (loadingModelObserver.modelError !== undefined) {
                loadingModelObserver.modelError(error);
            }
        };
        const zipObserver: ZipObserver = {
            zipReady: (zip: ZipArchive): void => {
                try {
                    if (modelEntryName == null) {
                        // Search an entry ending with the given extension
                        const entries = zip.entries(/.*/);
                        const suffix = "." + this.modelExtension.toLowerCase();
                        for (let i = 0; i < entries.length; i++) {
                            const name = entries[i].name.toLowerCase();
                            if (name.length >= suffix.length && name.substring(name.length - suffix.length) === suffix) {
                                this.parseModelEntry(entries[i], zip, zipUrl, synchronous, loadingModelObserver);
                                return;
                            }
                        }
                        if (entries.length > 0) {
                            // If not found, try with the first entry
                            modelEntryName = entries[0].name;
                        } else {
                            reportError("Empty file");
                            return;
                        }
                    }
                    const modelEntry = zip.entry(decodeURIComponent(modelEntryName));
                    if (modelEntry == null) {
                        throw new Error("Missing entry " + modelEntryName);
                    }
                    this.parseModelEntry(modelEntry, zip, zipUrl, synchronous, loadingModelObserver);
                } catch (ex) {
                    reportError(ex);
                }
            },
            zipError: reportError,
            progression: (part: string, info: string, percentage: number): void => {
                loadingModelObserver.progression(ModelLoader.READING_MODEL, info, percentage);
            }
        };
        if (modelEntryName == null) {
            // The URL may be the one of a model file and no archive (a stored resources/<sha256>.obj), which Java's loaders read too (defect 870)
            zipObserver.loneFileName = "model";
        }
        ZIPTools.getZIP(url, synchronous, zipObserver);
    }

    /**
     * Clears the list of 3D models waiting to be parsed by this loader.
     */
    public clear(): void {
        this.waitingParsedEntries = [];
    }

    /**
     * Parses the content of the given entry to create the scene it contains.
     */
    private parseModelEntry(modelEntry: ZipEntry, zip: ZipArchive, zipUrl: string, synchronous: boolean,
                            loadingModelObserver: ModelLoader.LoadingObserver): void {
        if (synchronous) {
            const modelContent = this.getModelContent(modelEntry);
            loadingModelObserver.progression(ModelLoader.READING_MODEL, modelEntry.name, 1);
            const modelContext: ModelLoader.ModelContext = {appearances: new Map<string, Appearance3D>()};
            this.parseDependencies(modelContent, modelEntry.name, zip, modelContext);
            const scene = this.parseEntryScene(modelContent, modelEntry.name, zip, modelContext, null, loadingModelObserver.progression);
            this.loadTextureImages(scene, new Map<string, TextureManager.TextureImage>(), zip, zipUrl);
            loadingModelObserver.modelLoaded(scene);
        } else {
            this.waitingParsedEntries.push({modelEntry: modelEntry, zip: zip, zipUrl: zipUrl, loadingModelObserver: loadingModelObserver});
            this.parseNextWaitingEntry();
        }
    }

    /**
     * Parses asynchronously the waiting entries.
     */
    private parseNextWaitingEntry(): void {
        // Parse model files one at a time to avoid keeping in memory unzipped content not yet used
        const parsedEntry = this.parserBusy ? undefined : this.waitingParsedEntries.shift();
        if (parsedEntry !== undefined) {
            // The entry left the waiting list before it is read, so that an entry that can't be read is never met again
            const modelEntryName = parsedEntry.modelEntry.name;
            const modelContext: ModelLoader.ModelContext = {appearances: new Map<string, Appearance3D>()};
            let modelContent: string;
            try {
                // Get model content to parse
                modelContent = this.getModelContent(parsedEntry.modelEntry);
                parsedEntry.loadingModelObserver.progression(ModelLoader.READING_MODEL, modelEntryName, 1);
                this.parseDependencies(modelContent, modelEntryName, parsedEntry.zip, modelContext);
            } catch (ex) {
                // Tell only the observer of this entry, then go on with the next waiting one
                this.failEntry(parsedEntry, ex);
                return;
            }
            this.parserBusy = true;
            // Post future work (avoid worker because the amount of data to transfer back and forth slows the program)
            setTimeout(() => {
                let sceneTold = false;
                try {
                    this.parseEntryScene(modelContent, modelEntryName, parsedEntry.zip, modelContext,
                        (scene: Node3D): void => {
                            sceneTold = true;
                            try {
                                this.loadTextureImages(scene, new Map<string, TextureManager.TextureImage>(), parsedEntry.zip, parsedEntry.zipUrl);
                                parsedEntry.loadingModelObserver.modelLoaded(scene);
                            } finally {
                                this.parserBusy = false;
                                this.parseNextWaitingEntry();
                            }
                        },
                        parsedEntry.loadingModelObserver.progression);
                } catch (ex) {
                    if (sceneTold) {
                        // The observer's own failure: the browser reports it, the queue has gone on
                        throw ex;
                    }
                    // A parser that fails before it tells its scene must not keep the queue waiting for it
                    this.failEntry(parsedEntry, ex);
                }
            }, 0);
        }
    }

    /**
     * Tells the observer of an entry that it can't be loaded, then goes on with the waiting entries, even if the observer fails.
     */
    private failEntry(parsedEntry: ModelLoader.ParsedEntry, error: unknown): void {
        this.parserBusy = false;
        try {
            if (parsedEntry.loadingModelObserver.modelError !== undefined) {
                parsedEntry.loadingModelObserver.modelError(error);
            }
        } finally {
            this.parseNextWaitingEntry();
        }
    }

    /**
     * Loads the textures images used by appearances of the scene.
     */
    private loadTextureImages(node: Node3D | null, images: Map<string, TextureManager.TextureImage>, zip: ZipArchive, zipUrl: string): void {
        if (node instanceof Group3D) {
            for (let i = 0; i < node.children.length; i++) {
                this.loadTextureImages(node.children[i], images, zip, zipUrl);
            }
        } else if (node instanceof Link3D) {
            this.loadTextureImages(node.getSharedGroup(), images, zip, zipUrl);
        } else if (node instanceof Shape3D) {
            const appearance = node.getAppearance();
            if (appearance != null) {
                const imageEntryName = appearance.imageEntryName;
                if (imageEntryName !== undefined) {
                    const loadedImage = images.get(imageEntryName);
                    if (loadedImage !== undefined) {
                        appearance.setTextureImage(loadedImage);
                    } else {
                        const image: TextureManager.TextureImage = new Image();
                        image.crossOrigin = "anonymous";
                        appearance.setTextureImage(image);
                        image.url = "jar:" + zipUrl + "!/" + imageEntryName;
                        // Store loaded image to avoid duplicates
                        images.set(imageEntryName, image);

                        try {
                            const imageEntry = zip.entry(decodeURIComponent(imageEntryName));
                            if (imageEntry != null) {
                                const imageData = imageEntry.binary();
                                const base64Image = btoa(imageData);
                                const extension = imageEntryName.substring(imageEntryName.lastIndexOf(".") + 1).toLowerCase();
                                const mimeType = ZIPTools.isJPEGImage(imageData)
                                    ? "image/jpeg"
                                    : (ZIPTools.isPNGImage(imageData)
                                        ? "image/png"
                                        : ("image/" + extension));
                                // Detect quickly if a PNG image use transparency
                                image.transparent = ZIPTools.isTransparentImage(imageData);
                                image.src = "data:" + mimeType + ";base64," + base64Image;
                            } else {
                                appearance.setTextureImage(null);
                            }
                        } catch (ex) {
                            // A damaged texture entry gives no texture, as a missing one does (the model and the queue go on)
                            appearance.setTextureImage(null);
                        }
                    }
                }
            }
        }
    }

    /**
     * Returns the content of the model stored in the given entry.
     */
    protected getModelContent(modelEntry: ZipEntry): string {
        return modelEntry.binary();
    }

    /**
     * Parses the dependencies of the model content if any and stores the materials it describes in <code>modelContext</code>.
     */
    protected parseDependencies(modelContent: string, modelEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext): void {
    }

    /**
     * Parses the given model content and calls onmodelloaded asynchronously or
     * returns the scene it describes if onmodelloaded is null.
     */
    protected abstract parseEntryScene(modelContent: string, modelEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                                       onmodelloaded: null, onprogression: ModelLoader.Progression): Node3D;
    protected abstract parseEntryScene(modelContent: string, modelEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                                       onmodelloaded: (scene: Node3D) => void, onprogression: ModelLoader.Progression): void;
}

namespace ModelLoader {
    /** Tells how far the loading of a model is. */
    export type Progression = (part: string, info: string, percentage: number) => void;

    /** What notifies the loading of a model: <code>modelError</code> may be missing. */
    export interface LoadingObserver {
        modelLoaded(model: Node3D): void;
        modelError?(error: unknown): void;
        progression: Progression;
    }

    /** What a loader reads from a model's other files before it parses the model: the materials of an OBJ model. */
    export interface ModelContext {
        appearances: Map<string, Appearance3D>;
    }

    /** An entry waiting to be parsed. */
    export interface ParsedEntry {
        modelEntry: ZipEntry;
        zip: ZipArchive;
        zipUrl: string;
        loadingModelObserver: LoadingObserver;
    }
}
