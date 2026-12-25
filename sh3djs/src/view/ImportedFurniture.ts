/*
 * ImportedFurniture.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md, the Import furniture wizard, spec docs/superpowers/specs/2026-12-22-import-wizard-design.md, section 3): the parts of the wizard
 * that need no DOM, the files chosen by the user, the rotation of the model, the size that follows it and the icon. Sweet Home 3D's wizard
 * (ImportedFurnitureWizardStepsPanel.java, FileContentManager.java, bb90e71) reads one file on disk; the page reads the files the browser gives it.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The pure functions of the import furniture wizard of the page.
 */
namespace ImportedFurniture {
    /** What a chosen file is, by its extension. */
    export type FileKind = "model" | "archive" | "material" | "image" | "other";

    /** A file chosen by the user: its name and its bytes. */
    export interface ChosenFile {
        readonly name: string;
        readonly bytes: Uint8Array;
    }

    /** The ZIP the model is read from, its model entry and the name of the piece. */
    export interface ModelArchive {
        readonly bytes: Uint8Array;
        readonly entry: string;
        readonly name: string;
    }

    /** Why the chosen files give no model: "format" (not a model the wizard reads) or "read" (the archive cannot be read). */
    export type ArchiveError = "format" | "read";

    const MODEL_EXTENSIONS: string[] = ["obj", "dae", "3ds"];
    const ARCHIVE_EXTENSIONS: string[] = ["zip", "kmz"];
    const IMAGE_EXTENSIONS: string[] = ["png", "jpg", "jpeg", "gif", "bmp"];

    /** The most tokens of a line that make one path with spaces. */
    const MAXIMUM_PATH_TOKENS = 8;

    /** The lines of an MTL file that name a file, by their first word. */
    const MATERIAL_FILE_KEYS: string[] = ["map_Kd", "map_Ka", "map_Ks", "map_d", "map_bump", "bump", "norm", "refl"];

    /** The options of a map line of an MTL file and the number of values each takes. */
    const MAP_OPTION_VALUES: Record<string, number> = {blendu: 1, blendv: 1, cc: 1, clamp: 1, mm: 2, o: 3, s: 3, t: 3, texres: 1, bm: 1, imfchan: 1, type: 1};

    function extensionOf(fileName: string): string {
        const pointIndex = fileName.lastIndexOf(".");
        return pointIndex === -1 ? "" : fileName.substring(pointIndex + 1).toLowerCase();
    }

    /** Returns what the file called <code>fileName</code> is, whatever the case of its extension. */
    export function kindOf(fileName: string): FileKind {
        const extension = extensionOf(fileName);
        if (MODEL_EXTENSIONS.indexOf(extension) !== -1) {
            return "model";
        } else if (ARCHIVE_EXTENSIONS.indexOf(extension) !== -1) {
            return "archive";
        } else if (extension === "mtl") {
            return "material";
        } else if (IMAGE_EXTENSIONS.indexOf(extension) !== -1) {
            return "image";
        }
        return "other";
    }

    /**
     * Returns the name of the piece made of the file called <code>fileName</code>: the name without its last extension
     * (FileContentManager.java:503-509 at bb90e71, <code>lastIndexOf('.')</code> and <code>substring(0, pointIndex)</code>).
     */
    export function presentationName(fileName: string): string {
        const pointIndex = fileName.lastIndexOf(".");
        return pointIndex === -1 ? fileName : fileName.substring(0, pointIndex);
    }

    /** Returns the last part of a path written with / or \ separators. */
    function lastPart(path: string): string {
        return path.substring(Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\")) + 1);
    }

    /**
     * Returns the model entry of an archive: the first entry, in archive order, that ends with .obj, else .dae, else .3ds (case ignored),
     * not counting folders, names whose last part starts with a point and the entries of a __MACOSX folder; <code>null</code> when it has none.
     */
    export function modelEntry(entryNames: string[]): string | null {
        const candidates: string[] = [];
        for (const name of entryNames) {
            const last = lastPart(name);
            if (last !== "" && last.charAt(0) !== "." && ("/" + name).indexOf("/__MACOSX/") === -1) {
                candidates.push(name);
            }
        }
        for (const extension of MODEL_EXTENSIONS) {
            for (const name of candidates) {
                if (extensionOf(name) === extension) {
                    return name;
                }
            }
        }
        return null;
    }

    /** Returns the lines of <code>text</code>, whatever their end. */
    function linesOf(text: string): string[] {
        return text.split(/\r\n|\r|\n/);
    }

    /** What follows the key of a line that names files: its text as written and where each of its words starts in it. */
    interface ReferenceLine {
        readonly body: string;
        readonly words: string[];
        readonly starts: number[];
    }

    /** Returns what follows the first word of the lines of <code>text</code> that start with one of the keys of <code>kind</code>. */
    function referenceLines(text: string, kind: "obj" | "mtl"): ReferenceLine[] {
        const keys = kind === "obj" ? ["mtllib"] : MATERIAL_FILE_KEYS;
        const lines: ReferenceLine[] = [];
        for (const line of linesOf(text)) {
            const trimmed = line.trim();
            const key = /^\S+/.exec(trimmed);
            if (key != null && keys.indexOf(key[0]) !== -1) {
                // as the OBJ loader reads it: the line after its key, trimmed
                const body = trimmed.substring(key[0].length).trim();
                const words: string[] = [];
                const starts: number[] = [];
                const wordPattern = /\S+/g;
                for (let word = wordPattern.exec(body); word != null; word = wordPattern.exec(body)) {
                    words.push(word[0]);
                    starts.push(word.index);
                }
                if (words.length > 0) {
                    lines.push({body: body, words: words, starts: starts});
                }
            }
        }
        return lines;
    }

    /** Tells whether a path written in a model file stays inside the archive, judged on a copy with / for \ (no .. part, not absolute). */
    function isInside(path: string): boolean {
        const normalized = path.replace(/\\/g, "/");
        if (normalized === "" || normalized.charAt(0) === "/" || /^[A-Za-z]:/.test(normalized)) {
            return false;
        }
        for (const part of normalized.split("/")) {
            if (part === "..") {
                return false;
            }
        }
        return true;
    }

    /** Returns how many of the first <code>words</code> of a map line are its options (<code>-s 1 1 1</code>), which come before the file name. */
    function optionsLength(words: string[]): number {
        let index = 0;
        while (index < words.length - 1 && words[index].charAt(0) === "-" && MAP_OPTION_VALUES[words[index].substring(1)] !== undefined) {
            let values = MAP_OPTION_VALUES[words[index].substring(1)];
            index++;
            while (values > 0 && index < words.length - 1 && !isNaN(Number(words[index]))) {
                index++;
                values--;
            }
        }
        return index;
    }

    /**
     * Returns the paths the lines of <code>text</code> write, as written, for the files <code>isChosen</code> accepts (by the last part of
     * the path). An OBJ's <code>mtllib</code> line gives each of its words that is chosen or, when none is, the whole line as the OBJ loader
     * tries it (a file name with spaces, its blanks as written); an MTL's line gives what follows the options of its map when that is chosen
     * (a file name may hold spaces) or else the shortest end of the line that is.
     */
    function pathsWrittenIn(text: string, kind: "obj" | "mtl", isChosen: (path: string) => boolean): string[] {
        const paths: string[] = [];
        for (const line of referenceLines(text, kind)) {
            if (kind === "obj") {
                const chosen = line.body.split(" ").filter(word => isInside(word) && isChosen(word));
                if (chosen.length === 0 && line.words.length > 1 && isInside(line.body) && isChosen(line.body)) {
                    paths.push(line.body);
                }
                for (const word of chosen) {
                    paths.push(word);
                }
            } else {
                const path = line.body.substring(line.starts[optionsLength(line.words)]);
                if (isInside(path) && isChosen(path)) {
                    paths.push(path);
                } else {
                    // not the file name after the options: the shortest end of the line that is a chosen file's path
                    for (let start = line.words.length - 1; start >= 0 && line.words.length - start <= MAXIMUM_PATH_TOKENS; start--) {
                        const end = line.body.substring(line.starts[start]);
                        if (isInside(end) && isChosen(end)) {
                            paths.push(end);
                            break;
                        }
                    }
                }
            }
        }
        return paths;
    }

    /**
     * Returns the archive the wizard reads the model of the chosen <code>files</code> from: the chosen ZIP or KMZ as it is, or the model file
     * (OBJ, DAE or 3DS) zipped with the MTL and image files chosen with it, stored at their own names and, for a file an OBJ or an MTL names
     * by a relative path whose last part is the name of a chosen file, also at that path as written (the loaders look an entry up as written).
     * @param time the modification time of the entries of the archive made here
     */
    export function modelArchive(files: ChosenFile[], time: Date): ModelArchive | ArchiveError {
        const archives = files.filter(file => kindOf(file.name) === "archive");
        if (archives.length > 0) {
            if (files.length !== 1) {
                return "format";
            }
            return archiveModel(archives[0]);
        }
        const models = files.filter(file => kindOf(file.name) === "model");
        if (models.length !== 1) {
            return "format";
        }
        const model = models[0];
        const companions = files.filter(file => kindOf(file.name) === "material" || kindOf(file.name) === "image");
        try {
            const writer = new ZipWriter();
            const names: Record<string, boolean> = {};
            writer.add(model.name, model.bytes, 8);
            names[model.name] = true;
            for (const file of companions) {
                writer.add(file.name, file.bytes, 8);
                names[file.name] = true;
            }
            const scanned: {text: string; kind: "obj" | "mtl"}[] = [];
            if (extensionOf(model.name) === "obj") {
                scanned.push({text: Utf8.decode(model.bytes), kind: "obj"});
            }
            for (const file of companions) {
                if (kindOf(file.name) === "material") {
                    scanned.push({text: Utf8.decode(file.bytes), kind: "mtl"});
                }
            }
            for (const source of scanned) {
                const isChosen = (path: string): boolean => companionNamed(companions, lastPart(path)) != null;
                for (const path of pathsWrittenIn(source.text, source.kind, isChosen)) {
                    const companion = companionNamed(companions, lastPart(path));
                    if (names[path] !== true && companion != null) {
                        writer.add(path, companion.bytes, 8);
                        names[path] = true;
                    }
                }
            }
            return {bytes: writer.toBytes(time), entry: model.name, name: presentationName(model.name)};
        } catch (ex) {
            return unreadable(ex);
        }
    }

    /** Returns "read" for a failure of the ZIP library (a name or an archive it refuses); any other error is a bug and is thrown again. */
    function unreadable(failure: unknown): ArchiveError {
        if (failure instanceof ZipException) {
            return "read";
        }
        throw failure;
    }

    function companionNamed(companions: ChosenFile[], name: string): ChosenFile | null {
        for (const file of companions) {
            if (file.name === name) {
                return file;
            }
        }
        return null;
    }

    function archiveModel(archive: ChosenFile): ModelArchive | ArchiveError {
        try {
            const names: string[] = [];
            for (const entry of ZipArchive.read(archive.bytes).entries(/(?:)/)) {
                names.push(entry.name);
            }
            const entry = modelEntry(names);
            return entry == null ? "read" : {bytes: archive.bytes, entry: entry, name: presentationName(archive.name)};
        } catch (ex) {
            return unreadable(ex);
        }
    }

    /**
     * Returns the URL of <code>entry</code> in the archive at <code>archiveURL</code>: <code>jar:</code>, the archive's URL, <code>!/</code> and
     * the entry's name encoded as Java's <code>URLEncoder</code> does, with <code>%20</code> for a space and the <code>/</code> kept.
     */
    export function entryURL(archiveURL: string, entry: string): string {
        const parts: string[] = [];
        for (const part of entry.split("/")) {
            parts.push(encodeURIComponent(part).replace(/[!'()~]/g, character => "%" + character.charCodeAt(0).toString(16).toUpperCase()));
        }
        return "jar:" + archiveURL + "!/" + parts.join("/");
    }

    /** Returns the 3 x 3 matrix of a rotation of <code>degrees</code> about X or Y, as Java3D's <code>Transform3D.rotX</code> and <code>rotY</code> set it. */
    function rotationMatrix(axis: "X" | "Y", degrees: number): number[][] {
        const angle = degrees * Math.PI / 180;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return axis === "X"
            ? [[1, 0, 0], [0, cos, -sin], [0, sin, cos]]
            : [[cos, 0, sin], [0, 1, 0], [-sin, 0, cos]];
    }

    /**
     * Returns the rotation of the model once the user turns it by <code>degrees</code> about the X or Y axis: the turn multiplied by the
     * <code>rotation</code> already applied, the turn on the left (<code>leftRotation.mul(oldTransform)</code>,
     * ImportedFurnitureWizardStepsPanel.java:325-331 at bb90e71), each entry rounded to a float as Java's <code>Matrix3f</code> keeps it.
     */
    export function turn(rotation: number[][], axis: "X" | "Y", degrees: number): number[][] {
        const left = rotationMatrix(axis, degrees);
        const result: number[][] = [];
        for (let row = 0; row < 3; row++) {
            const values: number[] = [];
            for (let column = 0; column < 3; column++) {
                let sum = 0;
                for (let k = 0; k < 3; k++) {
                    sum += left[row][k] * rotation[k][column];
                }
                values.push(Math.fround(sum));
            }
            result.push(values);
        }
        return result;
    }

    /** Returns the 4 x 4 matrix (column-major, doubles) that holds the 3 x 3 <code>rotation</code>, its entries rounded to floats. */
    function matrixOf(rotation: number[][]): DoubleMatrix.Matrix {
        const matrix = DoubleMatrix.identity();
        for (let row = 0; row < 3; row++) {
            for (let column = 0; column < 3; column++) {
                matrix[4 * column + row] = Math.fround(rotation[row][column]);
            }
        }
        return matrix;
    }

    /**
     * Returns the width, height and depth of the model once its rotation goes from <code>oldRotation</code> to <code>newRotation</code>, when
     * its size is <code>width</code> x <code>height</code> x <code>depth</code> now (<code>updateSize</code>,
     * ImportedFurnitureWizardStepsPanel.java:1804-1838 at bb90e71): the size of the model under the new rotation, the old one undone, the
     * scale of the size and the normalization of the model; <code>null</code> when the model is empty.
     */
    export function sizeAfterRotation(model: Node3D, oldRotation: number[][], newRotation: number[][],
                                      width: number, height: number, depth: number): number[] | null {
        const modelManager = ModelManager.getInstance();
        if (modelManager.getBounds(model).isEmpty()) {
            // Java's getSize throws an IllegalArgumentException for an empty model, which updateSize ignores (IFWSP:1834-1836)
            return null;
        }
        const normalization = Array.prototype.slice.call(modelManager.getNormalizedTransform(model, oldRotation, 1)) as number[];
        const scaleTransform = DoubleMatrix.multiply(DoubleMatrix.scaling(width, height, depth), normalization);
        const inverse = DoubleMatrix.invert(matrixOf(oldRotation));
        if (inverse == null) {
            return null;
        }
        const backRotation = DoubleMatrix.multiply(inverse, scaleTransform);
        const transform = DoubleMatrix.multiply(matrixOf(newRotation), backRotation);
        const size = modelManager.getSize(model, transform);
        return [size[0], size[1], size[2]];
    }

    /** Tells whether one of the materials of <code>model</code> has a name that starts with the edge color material prefix. */
    export function hasEdgeColorMaterial(model: Node3D): boolean {
        if (model instanceof Group3D) {
            for (const child of model.children) {
                if (hasEdgeColorMaterial(child)) {
                    return true;
                }
            }
        } else if (model instanceof Link3D) {
            const shared = model.getSharedGroup();
            return shared != null && hasEdgeColorMaterial(shared);
        } else if (model instanceof Shape3D) {
            const appearance = model.getAppearance();
            const name = appearance == null ? undefined : appearance.getName();
            return name !== undefined && name.indexOf(ModelManager.EDGE_COLOR_MATERIAL_PREFIX) === 0;
        }
        return false;
    }

    /** Returns the category of <code>catalog</code> called <code>name</code>, else a new category of that name, which the catalog does not hold. */
    export function defaultCategory(catalog: FurnitureCatalog, name: string): FurnitureCategory {
        for (const category of catalog.getCategories()) {
            if (category.getName() === name) {
                return category;
            }
        }
        return new FurnitureCategory(name);
    }

    function decodeBase64(text: string): Uint8Array {
        const binary = atob(text);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }

    /** Returns the content of a PNG image given as a data URL (<code>data:image/png;base64,...</code>). */
    export function iconContent(dataURL: string): BlobURLContent {
        return new BlobURLContent(new Blob([decodeBase64(dataURL.substring(dataURL.indexOf(",") + 1))], {type: "image/png"}));
    }
}
