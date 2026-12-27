/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createImportedFurnitureWizardStepsView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * JSViewFactory.js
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
 * The 3D models the import furniture wizard reads: the files the user chooses, put in an archive the model manager loads, and the archives to let go
 * once the wizard shows another model or is closed.
 */
class ModelFiles {
    private readonly observer: ModelFiles.Observer;
    /** Counts the models asked for: one read after another was asked for is forgotten. */
    private requests = 0;
    private archives: ModelFiles.Archive[] = [];

    public constructor(observer: ModelFiles.Observer) {
        this.observer = observer;
    }

    /** Reads the model of <code>files</code>. */
    public read(files: FileList): void {
        const request = ++this.requests;
        const chosen: ImportedFurniture.ChosenFile[] = [];
        let pending = files.length;
        let failed = false;
        const oneRead = (): void => {
            if (--pending === 0 && request === this.requests) {
                const archive = failed ? "read" : ImportedFurniture.modelArchive(chosen, new Date());
                if (typeof archive === "string") {
                    this.observer.failed(archive);
                } else {
                    this.loadArchive(archive, request);
                }
            }
        };
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const reader = new FileReader();
            reader.onload = (): void => {
                chosen[i] = { name: file.name, bytes: new Uint8Array(reader.result as ArrayBuffer) };
                oneRead();
            };
            reader.onerror = (): void => {
                failed = true;
                oneRead();
            };
            reader.readAsArrayBuffer(file);
        }
    }

    /** Loads a model that has an address already. */
    public load(content: URLContent, loaded: (model: Node3D) => void): void {
        this.loadModel(content, ++this.requests, loaded, (): void => undefined);
    }

    /** Forgets the model being read. */
    public cancel(): void {
        this.requests++;
    }

    /** Lets go the archives read for this wizard, except the one of <code>used</code> and those being loaded. */
    public release(used: Content | null): void {
        const kept: ModelFiles.Archive[] = [];
        for (const archive of this.archives) {
            if (archive.loading || archive.content === used) {
                kept.push(archive);
            } else {
                ModelManager.getInstance().unloadModel(archive.content, false);
                ZIPTools.disposeZIP(archive.url);
                delete URLContent.urlContents[archive.content.getURL()];
                delete URLContent.urlContents[archive.url];
                URL.revokeObjectURL(archive.url);
            }
        }
        this.archives = kept;
    }

    private loadArchive(archive: ImportedFurniture.ModelArchive, request: number): void {
        const url = BlobURLContent.fromBlob(new Blob([archive.bytes], { type: "application/zip" })).getURL();
        const content = URLContent.fromURL(ImportedFurniture.entryURL(url, archive.entry));
        const own: ModelFiles.Archive = { url, content, loading: true };
        this.archives.push(own);
        this.loadModel(content, request, (model): void => {
            const size = ModelFiles.checkedSize(model);
            if (size == null) {
                this.observer.failed("read");
            } else {
                this.observer.read({ content, model, size, name: archive.name, byteCount: archive.bytes.length });
            }
        }, (): void => {
            own.loading = false;
            this.observer.loaded();
        });
    }

    private loadModel(content: URLContent, request: number, loaded: (model: Node3D) => void, done: () => void): void {
        ModelManager.getInstance().loadModel(content, false, {
            modelUpdated: (model): void => {
                if (request === this.requests) {
                    loaded(model);
                }
                done();
            },
            modelError: (error): void => {
                if (request === this.requests) {
                    console.warn("Error loading model: " + String(error));
                    this.observer.failed("read");
                }
                done();
            },
        });
    }

    /** Returns the size of <code>model</code>, or null when it shows nothing or is flat. */
    private static checkedSize(model: Node3D): ArrayLike<number> | null {
        const modelManager = ModelManager.getInstance();
        if (modelManager.getBounds(model).isEmpty()) {
            return null;
        }
        const size = modelManager.getSize(model);
        for (let i = 0; i < size.length; i++) {
            if (!isFinite(size[i]) || size[i] <= 0) {
                return null;
            }
        }
        return size;
    }
}

namespace ModelFiles {
    /** An archive made of the files the user chose. */
    export interface Archive {
        readonly url: string;
        readonly content: URLContent;
        loading: boolean;
    }

    /** A model read from the files the user chose. */
    export interface ReadModel {
        readonly content: URLContent;
        readonly model: Node3D;
        /** Its width, height and depth. */
        readonly size: ArrayLike<number>;
        readonly name: string;
        readonly byteCount: number;
    }

    export interface Observer {
        readonly read: (model: ReadModel) => void;
        readonly failed: (error: ImportedFurniture.ArchiveError) => void;
        /** Called when an archive isn't being loaded any more, whether its model is shown or not. */
        readonly loaded: () => void;
    }
}
