/*
 * BackendHomeRecorder.ts
 *
 * Written for sweethome3djs-ts (2026-12-25, docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, no Java original): the recorder of a design of a backend: it reads
 * the design's file, and saves it with the CSRF token and the file it started from, every content stored once under its sha256
 * (docs/superpowers/specs/2026-12-12-editor-conversion-design.md, section 5). Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 * (the code it extends).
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

/** A content that has to be stored: what it is stored as (<code>key</code>, one for the contents that share their bytes), once known the name of the stored resource. */
interface BackendUpload {
    readonly key: string;
    readonly content: URLContent;
    /** What tells the user which file it is (the piece that uses it, and where it is). */
    readonly label: string;
    name: string | null;
}

/**
 * Reads and saves a design of a backend. A design is addressed by its settings (<code>BackendSettings</code>), never by a name or a path; a save is one
 * <code>POST</code> of a zip holding <code>Home.xml</code> alone, with the CSRF header and <code>X-Started-From</code> (the file the save started from, or
 * <code>none</code>). Every content a saved home uses is stored first, once, as a resource named by its sha256 (<code>HEAD</code> to ask, <code>POST</code> if
 * the answer is 404), and <code>Home.xml</code> names it relatively (<code>resources/&lt;sha256&gt;.&lt;ext&gt;</code>, or
 * <code>jar:resources/&lt;sha256&gt;.zip!/&lt;entry&gt;</code> for an entry of a stored zip): a saved design stands alone. The first error ends a save, and its
 * observer is told what happened; the home itself is never touched, so the work is never lost (Review Focus 1 of the plan).
 * Tested by tests/unit/page/BackendHomeRecorder.test.mjs.
 */
class BackendHomeRecorder extends HomeRecorder {
    /** The resources checked or stored at the same time. */
    private static readonly CONCURRENCY: number = 4;
    public static readonly STORED_NAME: RegExp = /^[0-9a-f]{64}\.[a-z0-9]{1,8}$/;

    private readonly settings: BackendSettings;
    private readonly session: BackendSession;
    private readonly transport: BackendTransport;
    /** The file the next save starts from: the page's, then each file this recorder saved. */
    private currentFile: number | null;
    /** The posts of zips not answered yet, the one on its way first. */
    private readonly posts: (() => void)[] = [];
    /** The name of the resource each key of an upload was stored as, kept for the life of the recorder (the same content is not read and hashed again by the next save). */
    private readonly storedNames: Map<string, string> = new Map<string, string>();
    /** What turns the bytes of an image the contract has no kind for (GIF, BMP, WebP...) into PNG or JPEG bytes. */
    private readonly imageEncoder: BackendHomeRecorder.ImageEncoder;

    /**
     * @param imageEncoder re-encodes an image that is not a PNG or a JPEG (the browser's, <code>BackendImageEncoder.encode</code>, when omitted); injected so that this file holds no DOM
     */
    public constructor(configuration: HomeRecorderConfiguration, settings: BackendSettings, session: BackendSession, transport: BackendTransport,
                       imageEncoder?: BackendHomeRecorder.ImageEncoder) {
        super(configuration);
        this.settings = settings;
        this.session = session;
        this.transport = transport;
        this.imageEncoder = imageEncoder === undefined ? BackendImageEncoder.encode : imageEncoder;
        this.currentFile = settings.currentFile;
    }

    /**
     * Returns the id of the file the next save starts from, null for a design with no file yet.
     */
    public getCurrentFile(): number | null {
        return this.currentFile;
    }

    /**
     * Sets the file the next save starts from: a home recovered in this browser saves from the file its work started from (<code>null</code> for none), so that a file
     * stored since is found by that save, which is then refused (409), never overwritten.
     */
    public setCurrentFile(file: number | null): void {
        this.currentFile = file;
    }

    /**
     * Reads the current file of the design, or the file of the given <code>version</code>, and tells <code>observer</code> the home, that the design has no file
     * (a 404), that the login ended (a 401 or a 419) or why it can't be read: a truncated zip, a resource of the design the backend lacks.
     */
    public readDesign(version: number | null, observer: BackendHomeRecorder.ReadObserver): void {
        const fileUrl = this.settings.urls.file;
        this.readFile(version == null ? fileUrl : BackendHomeRecorder.versionUrl(fileUrl, version), observer);
    }

    /**
     * Returns what the library changed since the version this copy was last made from, null for a design that has no such changes to take: one that is no copy, that
     * still follows its library, that has its latest version or that can't be saved.
     */
    public libraryChanges(): BackendHomeRecorder.Comparing | null {
        const copy = this.settings.copy;
        const urls = this.settings.urls;
        if (this.settings.readOnly != null || copy == null || copy.following || copy.base === copy.latest || urls.library == null || urls.pull == null) {
            return null;
        }
        return {
            base: BackendHomeRecorder.versionUrl(urls.library, copy.base), newer: BackendHomeRecorder.versionUrl(urls.library, copy.latest), url: urls.pull,
            headers: {"X-Started-From": this.startedFrom(), "X-Library-Version": String(copy.latest)}
        };
    }

    /**
     * Returns what was stored since the file this page started from: <code>current</code> is the design's file a refused save (409) named. Saved, the home starts from that one.
     */
    public storedChanges(current: number): BackendHomeRecorder.Comparing {
        const url = this.settings.urls.file;
        return {
            base: this.currentFile == null ? null : BackendHomeRecorder.versionUrl(url, this.currentFile), newer: BackendHomeRecorder.versionUrl(url, current), url,
            headers: {"X-Started-From": String(current)}
        };
    }

    /**
     * Compares the two files <code>comparing</code> names, and <code>home</code> with them (its contents are stored first, so that a content has one name in the three).
     * The home is not changed. Exactly one method of <code>observer</code> is told, unless the returned operation was aborted.
     */
    public compare(comparing: BackendHomeRecorder.Comparing, home: Home, observer: BackendHomeRecorder.CompareObserver): AbortableOperation {
        const state = {aborted: false};
        const failed = (): void => observer.failed(this.text((texts: BackendTexts.Texts): string => texts.compareFailed, {}));
        const textOf = (url: string, done: (xml: string) => void): void => {
            this.readFile(url, {
                homeLoaded: (read: Home): void => this.homeText(read, observer, state, done),
                noFile: (): void => this.unless(state, failed),
                sessionEnded: (): void => this.unless(state, (): void => observer.sessionEnded()),
                homeError: (error: Error): void => this.unless(state, (): void => {
                    console.log(error);
                    failed();
                })
            });
        };
        const compareWith = (base: string | null): void => textOf(comparing.newer, (newer: string): void => {
            // The open home is written and read once, as the two files were: the three texts are then the exporter's for the same reader
            this.homeText(home, observer, state, (mine: string): void => this.homeText(this.homeOf(mine), observer, state, (again: string): void => {
                observer.compared(new HomeComparison(base, newer, again));
            }));
        });
        if (comparing.base == null) {
            compareWith(null);
        } else {
            textOf(comparing.base, compareWith);
        }
        return {
            abort(): void {
                state.aborted = true;
            }
        };
    }

    /**
     * Saves the open home with the changes <code>ticks</code> names, as the design's next file. The open home is not changed: the page is to be loaded again.
     */
    public writeMerged(comparing: BackendHomeRecorder.Comparing, comparison: HomeComparison, ticks: string[], observer: BackendHomeRecorder.WriteObserver): AbortableOperation {
        // Cancelled, the merged file may be stored all the same, and the page does not show it: the next save still starts from the old file, and is told that it is stale
        return this.sendFile(this.homeOf(comparison.merge(ticks)), comparing.url, (): Record<string, string> => comparing.headers, observer, false);
    }

    /** Runs <code>tell</code> unless the operation was aborted. */
    private unless(state: {aborted: boolean}, tell: () => void): void {
        if (!state.aborted) {
            tell();
        }
    }

    /** Tells <code>done</code> the Home.xml of <code>home</code>, its contents named as the backend stores them. */
    private homeText(home: Home, observer: BackendHomeRecorder.Failures, state: {aborted: boolean}, done: (xml: string) => void): void {
        const snapshot = home.clone();
        this.store(snapshot, observer, state, (names: Record<string, string>): void => {
            const writer = new StringWriter();
            const exporter = this.getHomeXMLExporter();
            exporter.setSavedContentNames(names);
            exporter.writeElement(new XMLWriter(writer), snapshot);
            done(writer.toString());
        });
    }

    /** Returns the home of a Home.xml whose contents are all stored resources. */
    private homeOf(xml: string): Home {
        const handler = this.getHomeXMLHandler();
        handler.homeUrl = this.settings.urls.file;
        XmlReader.parse(xml, handler);
        const home = handler.getHome();
        if (home == null) {
            throw new IllegalStateError("BackendHomeRecorder: no home in the compared text");
        }
        return home;
    }

    private static versionUrl(url: string, version: number): string {
        return url + (url.indexOf("?") >= 0 ? "&" : "?") + "version=" + version;
    }

    private startedFrom(): string {
        return this.currentFile == null ? "none" : String(this.currentFile);
    }

    private readFile(url: string, observer: BackendHomeRecorder.ReadObserver): void {
        // The file of a design changes under the same URL: an archive kept from a former read is not this one
        ZIPTools.disposeZIP(url);
        this.readHome(url, {
            homeLoaded: (home: Home): void => {
                home.setName(this.settings.designName);
                this.checkResources(home, observer);
            },
            homeError: (error: unknown): void => {
                const status = BackendHomeRecorder.statusOf(error);
                if (status === 404) {
                    observer.noFile();
                } else if (status === 401 || status === 419) {
                    observer.sessionEnded();
                } else {
                    observer.homeError(error instanceof Error ? error : new Error(String(error)));
                }
            }
        });
    }

    /**
     * Saves <code>home</code> as the design's next file: its contents are stored first, then the zip is posted to the design's file URL with the CSRF header and
     * <code>X-Started-From</code>. Exactly one method of <code>observer</code> is told. Returns the operation whose <code>abort</code> tells nothing more.
     */
    public writeDesign(home: Home, observer: BackendHomeRecorder.WriteObserver): AbortableOperation {
        return this.sendFile(home, this.settings.urls.file, (): Record<string, string> => ({"X-Started-From": this.startedFrom()}), observer, true);
    }

    /** Posts <code>home</code> as the design's next file; <code>own</code> when it holds the page's work and nothing else. */
    private sendFile(home: Home, url: string, startHeaders: () => Record<string, string>, observer: BackendHomeRecorder.WriteObserver, own: boolean): AbortableOperation {
        return this.send(home, url, startHeaders, observer,
            (json: unknown): void => {
                const file = BackendHomeRecorder.positiveIntegerOf(json, "file");
                if (file == null) {
                    observer.failed(this.text((texts: BackendTexts.Texts): string => texts.saveFailed, {status: "200"}));
                } else {
                    observer.homeSaved(file);
                }
            }, (json: unknown, aborted: boolean): void => {
                // The file the backend stored is the next save's start, even when this save was aborted meanwhile (the next one would be a stale 409 against its own file)
                const file = BackendHomeRecorder.positiveIntegerOf(json, "file");
                if (file != null && (own || !aborted)) {
                    this.currentFile = file;
                    if (this.settings.copy != null) {
                        // the first file of its own separates a copy from its library
                        this.settings.copy.following = false;
                    }
                }
            });
    }

    /**
     * Makes a new design of <code>home</code> ("Save as"): the same storing of the contents, then the zip is posted to the promote URL. The editor URL the backend
     * answers must be on the page's origin. The design this recorder saves is unchanged.
     * @throws IllegalStateError if the design can't be copied (<code>canCreate</code> is false)
     */
    public promote(home: Home, observer: BackendHomeRecorder.PromoteObserver): AbortableOperation {
        const promoteUrl = this.settings.urls.promote;
        if (promoteUrl == null) {
            throw new IllegalStateError("BackendHomeRecorder: this design cannot be copied");
        }
        return this.send(home, promoteUrl, (): Record<string, string> => ({}), observer, (json: unknown): void => {
            const editor = BackendHomeRecorder.textOf(json, "editor");
            const editorUrl = editor == null ? null : this.sameOriginUrl(editor);
            if (editorUrl == null || BackendHomeRecorder.positiveIntegerOf(json, "design") == null) {
                observer.failed(this.text((texts: BackendTexts.Texts): string => texts.saveFailed, {status: "200"}));
            } else {
                observer.promoted(editorUrl);
            }
        });
    }

    /**
     * Stores <code>blob</code> (an image or a model of the user's preferences) as a resource of the backend, by the same path as the contents of a saved design: its sha256 names it, a
     * <code>HEAD</code> asks whether the backend has it, a <code>POST</code> sends it if not, and the name the backend answers is what the caller keeps. Exactly one method of
     * <code>observer</code> is told, unless the returned operation was aborted.
     */
    public storeResource(blob: Blob, observer: BackendHomeRecorder.ResourceObserver): AbortableOperation {
        const state = {aborted: false};
        let ended = false;
        const end = (tell: () => void): void => {
            if (!ended && !state.aborted) {
                ended = true;
                tell();
            }
        };
        const failures: BackendHomeRecorder.Failures = {
            conflict: (): void => end((): void => observer.failed(409, this.text((texts: BackendTexts.Texts): string => texts.saveFailed, {status: "409"}))),
            sessionEnded: (): void => end((): void => observer.failed(401, this.text((texts: BackendTexts.Texts): string => texts.sessionEndedMessage, {}))),
            refused: (message: string, status: number): void => end((): void => observer.failed(status, message.length > 0 ? message
                : this.text((texts: BackendTexts.Texts): string => texts.saveFailed, {status: String(status)}))),
            failed: (message: string): void => end((): void => observer.failed(0, message))
        };
        const failed = (): void => failures.failed(this.text((texts: BackendTexts.Texts): string => texts.uploadFailed, {name: blob.type.length > 0 ? blob.type : "preferences"}));
        const stop = (tell: () => void): void => tell();
        blob.arrayBuffer().then((buffer: ArrayBuffer): void => {
            this.storeData(new Uint8Array(buffer), [], failed, stop, failures, (name: string): void => end((): void => observer.stored(name)));
        }, failed);
        return {
            abort(): void {
                state.aborted = true;
            }
        };
    }

    /**
     * Returns the handler that reads the stored resources' relative names and refuses every other URL that is not inside the page's catalogue (<code>lib/resources/</code>).
     */
    protected getHomeXMLHandler(): HomeXMLHandler {
        return new BackendHomeRecorder.Handler(new URL("lib/resources/", document.baseURI).href, this.settings.resourcePrefix, this.resourceBase());
    }

    // ---- reading

    /**
     * Returns the status an error of <code>ZIPTools.getZIP</code> names (<code>404 while requesting ...</code>), or -1.
     */
    private static statusOf(error: unknown): number {
        const match = error instanceof Error ? /^(\d{3}) while requesting /.exec(error.message) : null;
        return match == null ? -1 : parseInt(match[1], 10);
    }

    /**
     * Asks the backend, once for each, whether the resources the home names are stored (a <code>HEAD</code>): a design that names one that is missing is
     * a read error, not a model that fails to load later. Tells <code>observer</code> the home when all are.
     */
    private checkResources(home: Home, observer: BackendHomeRecorder.ReadObserver): void {
        const found: URLContent[] = [];
        this.searchContents(home, [], found, (content: URLContent): boolean => this.storedNameOf(content) != null);
        const urls: string[] = [];
        for (let i = 0; i < found.length; i++) {
            const url = this.resourceBase() + this.storedFileOf(found[i]);
            if (urls.indexOf(url) < 0) {
                urls.push(url);
            }
        }
        let remaining = urls.length;
        let failed = false;
        const fail = (tell: () => void): void => {
            if (!failed) {
                failed = true;
                tell();
            }
        };
        if (remaining === 0) {
            observer.homeLoaded(home);
        }
        // At most CONCURRENCY questions at a time, as the writes: a design with hundreds of textures does not send hundreds of requests at once
        let next = 0;
        let running = 0;
        const pump = (): void => {
            while (running < BackendHomeRecorder.CONCURRENCY && next < urls.length) {
                const url = urls[next++];
                running++;
                this.transport.send("HEAD", url, null, {}, (response: BackendResponse): void => {
                    running--;
                    if (response.status === 200) {
                        remaining--;
                        if (remaining === 0 && !failed) {
                            observer.homeLoaded(home);
                        }
                    } else if (response.status === 401 || response.status === 419) {
                        fail((): void => observer.sessionEnded());
                    } else {
                        fail((): void => observer.homeError(new Error("A resource of the design is missing (" + response.status + "): " + url)));
                    }
                    pump();
                });
            }
        };
        pump();
    }

    // ---- writing

    /**
     * Stores the contents of a copy of <code>home</code> taken now (a content added meanwhile is in the next save, never named by its absolute URL), then posts the
     * zip of that copy to <code>url</code> and tells <code>answered</code> the JSON of a 200 (unless the save was aborted); <code>recorded</code>, when given, is told
     * that JSON even then. Every other end is told to <code>observer</code>. One zip is posted at a time: a save made while a cancelled one is on its way waits for its
     * answer, and <code>startHeaders</code> is asked when the zip is posted. A save aborted before that is not posted.
     */
    private send(home: Home, url: string, startHeaders: () => Record<string, string>, observer: BackendHomeRecorder.Failures,
                 answered: (json: unknown) => void, recorded?: (json: unknown, aborted: boolean) => void): AbortableOperation {
        const state = {aborted: false};
        const snapshot = home.clone();
        this.store(snapshot, observer, state, (names: Record<string, string>): void => {
            this.writeHomeToZip(snapshot, this.settings.designName, [], names, "blob", {
                homeSaved: (savedHome: Home, data: HomeZipData): void => this.queue((): void => {
                    if (state.aborted) {
                        this.postNext();
                        return;
                    }
                    const headers = Object.assign(this.session.headers(), startHeaders());
                    headers["Content-Type"] = "application/zip";
                    this.transport.send("POST", url, data as Blob, headers, (response: BackendResponse): void => {
                        const outcome = BackendSession.classify(response);
                        if (outcome.kind === "ok" && recorded !== undefined) {
                            recorded(outcome.json, state.aborted);
                        }
                        this.postNext();
                        if (!state.aborted) {
                            if (outcome.kind === "ok") {
                                answered(outcome.json);
                            } else {
                                this.report(outcome, observer);
                            }
                        }
                    });
                }),
                homeError: (status: unknown, error: string): void => {
                    if (!state.aborted) {
                        observer.failed(error);
                    }
                }
            });
        });
        return {
            abort(): void {
                state.aborted = true;
            }
        };
    }

    /** Runs <code>post</code> once the posts before it are over; it ends with <code>postNext</code>. */
    private queue(post: () => void): void {
        this.posts.push(post);
        if (this.posts.length === 1) {
            post();
        }
    }

    /** The post at the head of the queue is over: runs the next one. */
    private postNext(): void {
        this.posts.shift();
        if (this.posts.length > 0) {
            this.posts[0]();
        }
    }

    /**
     * Tells <code>observer</code> what an answer that is not a success means.
     */
    private report(outcome: Exclude<BackendOutcome, {kind: "ok"}>, observer: BackendHomeRecorder.Failures): void {
        if (outcome.kind === "session-ended") {
            observer.sessionEnded();
        } else if (outcome.kind === "conflict") {
            observer.conflict(outcome);
        } else if (outcome.kind === "refused") {
            observer.refused(outcome.message, outcome.status);
        } else {
            observer.failed(outcome.status === 0
                ? this.text((texts: BackendTexts.Texts): string => texts.saveNoAnswer, {})
                : this.text((texts: BackendTexts.Texts): string => texts.saveFailed, {status: String(outcome.status)}));
        }
    }

    /**
     * Returns the text <code>pick</code> chooses in the language of the page, its places filled by <code>values</code>.
     */
    private text(pick: (texts: BackendTexts.Texts) => string, values: {[name: string]: string}): string {
        const language = Locales.getDefault();
        return BackendTexts.format(pick(BackendTexts.get(language == null ? "en" : language)), values);
    }

    /**
     * Returns the URL of the stored resource <code>name</code> (the endpoint, a slash unless it ends with one, and the name): the one rule of the resource endpoint,
     * which the preferences' read URL pattern (<code>resourceUrl("%s")</code>) takes from here.
     */
    public resourceUrl(name: string): string {
        return this.resourceBase() + name;
    }

    /**
     * Returns the URL the resources are stored at (the endpoint, and a slash).
     */
    private resourceBase(): string {
        const url = this.settings.urls.resources;
        return url.charAt(url.length - 1) === "/" ? url : url + "/";
    }

    /**
     * Returns the file name (<code>&lt;sha256&gt;.&lt;ext&gt;</code>) of the stored resource <code>content</code> is, or of the zip it is an entry of, else null.
     */
    private storedFileOf(content: URLContent): string | null {
        const base = URLContent.fromURL(this.resourceBase()).getURL();
        const url = content.getURL();
        const start = content.isJAREntry() ? "jar:".length : 0;
        if (url.indexOf(base) !== start) {
            return null;
        }
        const end = start === 0 ? url.length : url.indexOf("!/");
        const file = url.substring(start + base.length, end);
        return BackendHomeRecorder.STORED_NAME.test(file) ? file : null;
    }

    /**
     * Returns the name <code>Home.xml</code> gives <code>content</code> when it is a stored resource already, else null.
     */
    private storedNameOf(content: URLContent): string | null {
        const file = this.storedFileOf(content);
        if (file == null) {
            return null;
        }
        const prefix = this.settings.resourcePrefix;
        return content.isJAREntry() ? "jar:" + prefix + file + "!/" + content.getJAREntryName() : prefix + file;
    }

    /**
     * Returns what the stored copy of <code>content</code> is made of: the key that tells the contents that share their bytes, and the entry the content is of that copy.
     * A content that is not an entry is stored as it is; an entry of a home file alone (<code>0</code>) is stored as it is; the entries of a directory of a home file
     * (<code>1/model.obj</code>) become a zip of that directory; an entry of another zip is stored with its zip.
     */
    private static partsOf(content: URLContent): {key: string; entry: string | null} {
        if (!content.isJAREntry()) {
            return {key: "url:" + content.getURL(), entry: null};
        }
        const entry = content.getJAREntryName();
        if (content instanceof HomeURLContent) {
            const slash = entry.indexOf("/");
            return slash < 0
                ? {key: "entry:" + content.getURL(), entry: null}
                : {key: "directory:" + content.getJAREntryURL() + "!/" + entry.substring(0, slash + 1), entry: entry.substring(slash + 1)};
        }
        return {key: "zip:" + content.getJAREntryURL(), entry: entry};
    }

    /**
     * Stores the contents of <code>home</code> that are not stored yet and tells <code>stored</code> the names <code>Home.xml</code> gives them, by the URL of each.
     */
    private store(home: Home, observer: BackendHomeRecorder.Failures, state: {aborted: boolean}, stored: (names: Record<string, string>) => void): void {
        const contents: URLContent[] = [];
        this.searchContents(home, [], contents);
        const pieceNames = new Map<string, string>();
        BackendHomeRecorder.pieceNamesOf(home.getFurniture(), pieceNames);
        const names = Object.create(null) as Record<string, string>;
        const uploads: BackendUpload[] = [];
        const byKey = new Map<string, BackendUpload>();
        const users: {url: string; upload: BackendUpload; entry: string | null}[] = [];
        for (let i = 0; i < contents.length; i++) {
            const content = contents[i];
            const storedName = this.storedNameOf(content);
            if (storedName != null) {
                names[content.getURL()] = storedName;
            } else {
                const parts = BackendHomeRecorder.partsOf(content);
                let upload = byKey.get(parts.key);
                if (upload === undefined) {
                    const known = this.storedNames.get(parts.key);
                    upload = {key: parts.key, content: content, label: BackendHomeRecorder.labelOf(content, pieceNames), name: known === undefined ? null : known};
                    byKey.set(parts.key, upload);
                    uploads.push(upload);
                }
                users.push({url: content.getURL(), upload: upload, entry: parts.entry});
            }
        }

        let next = 0;
        let running = 0;
        let failed = false;
        let finished = false;
        const claimed: string[] = [];
        const stop = (tell: () => void): void => {
            if (!failed && !state.aborted) {
                failed = true;
                tell();
            }
        };
        const pump = (): void => {
            while (!failed && !state.aborted && running < BackendHomeRecorder.CONCURRENCY && next < uploads.length) {
                const upload = uploads[next++];
                if (upload.name == null) {
                    running++;
                    this.storeUpload(upload, claimed, stop, observer, (): void => {
                        running--;
                        pump();
                    });
                }
            }
            if (running === 0 && next >= uploads.length && !failed && !state.aborted && !finished) {
                finished = true;
                // Only a save that stored everything gives the names to the next saves: a name another upload of this save shares may be one whose POST failed
                for (let i = 0; i < uploads.length; i++) {
                    this.storedNames.set(uploads[i].key, String(uploads[i].name));
                }
                for (let i = 0; i < users.length; i++) {
                    const user = users[i];
                    const file = this.settings.resourcePrefix + user.upload.name;
                    names[user.url] = user.entry == null ? file : "jar:" + file + "!/" + user.entry;
                }
                stored(names);
            }
        };
        pump();
    }

    /**
     * Reads <code>upload</code>'s bytes, stores them under their sha256 (nothing is sent when the backend has them, or when another upload of this save has the same
     * bytes) and calls <code>done</code>; <code>stop</code> tells the first failure.
     */
    private storeUpload(upload: BackendUpload, claimed: string[], stop: (tell: () => void) => void, observer: BackendHomeRecorder.Failures, done: () => void): void {
        const failed = (): void => stop((): void => observer.failed(this.text((texts: BackendTexts.Texts): string => texts.uploadFailed,
            {name: upload.label})));
        this.bytesOf(upload, (read: Uint8Array): void => {
            this.storeData(read, claimed, failed, stop, observer, (name: string): void => {
                upload.name = name;
                done();
            });
        }, failed);
    }

    /**
     * Stores <code>read</code> (the bytes of a content) under their sha256 and tells <code>stored</code> the name: the kinds of the contract as they are, an image the contract has no kind for
     * (GIF, BMP, WebP...) as the PNG or JPEG the browser draws of it; any other data can not be stored (<code>failed</code>).
     */
    private storeData(read: Uint8Array, claimed: string[], failed: () => void, stop: (tell: () => void) => void, observer: BackendHomeRecorder.Failures,
                      stored: (name: string) => void): void {
        const known = BackendHomeRecorder.kindOf(read);
        if (known != null) {
            this.storeBytes(read, known, claimed, failed, stop, observer, stored);
        } else {
            this.imageEncoder(read, (encoded: Uint8Array | null): void => {
                const kind = encoded == null ? null : BackendHomeRecorder.kindOf(encoded);
                if (encoded == null || kind == null || (kind.extension !== "png" && kind.extension !== "jpg")) {
                    failed();
                } else {
                    this.storeBytes(encoded, kind, claimed, failed, stop, observer, stored);
                }
            });
        }
    }

    /**
     * Stores <code>bytes</code> (of <code>kind</code>) under their sha256 and tells <code>stored</code> the file name.
     */
    private storeBytes(bytes: Uint8Array, kind: {extension: string; type: string}, claimed: string[], failed: () => void,
                       stop: (tell: () => void) => void, observer: BackendHomeRecorder.Failures, stored: (name: string) => void): void {
        const cryptoApi: Crypto | undefined = window.crypto;
        const subtle = cryptoApi == null ? undefined : cryptoApi.subtle;
        if (subtle == null) {
            failed();
            return;
        }
        subtle.digest("SHA-256", bytes).then((hash: ArrayBuffer): void => {
            const name = BackendHomeRecorder.hexOf(new Uint8Array(hash)) + "." + kind.extension;
            if (claimed.indexOf(name) >= 0) {
                stored(name);
                return;
            }
            claimed.push(name);
            this.transport.send("HEAD", this.resourceBase() + name, null, {}, (found: BackendResponse): void => {
                if (found.status === 200) {
                    stored(name);
                } else if (found.status === 404) {
                    const headers = this.session.headers();
                    headers["Content-Type"] = kind.type;
                    headers["X-Resource-Name"] = name;
                    this.transport.send("POST", this.settings.urls.resources, new Blob([bytes], {type: kind.type}), headers, (answer: BackendResponse): void => {
                        const outcome = BackendSession.classify(answer);
                        if (outcome.kind === "ok") {
                            if (BackendHomeRecorder.textOf(outcome.json, "url") === this.settings.resourcePrefix + name) {
                                stored(name);
                            } else {
                                failed();
                            }
                        } else {
                            stop((): void => this.report(outcome, observer));
                        }
                    });
                } else if (found.status === 401 || found.status === 419) {
                    stop((): void => observer.sessionEnded());
                } else {
                    failed();
                }
            });
        }, failed);
    }

    /**
     * Reads the bytes an upload stores: the content's own, the home file's entry, the zip of a directory of a home file, or the zip a content is an entry of.
     */
    private bytesOf(upload: BackendUpload, ready: (bytes: Uint8Array) => void, failed: () => void): void {
        const content = upload.content;
        if (upload.key.indexOf("entry:") === 0) {
            ZIPTools.getZIP(content.getJAREntryURL(), false, {
                zipReady: (zip: ZipArchive): void => {
                    const entry = zip.entry(decodeURIComponent(content.getJAREntryName()));
                    if (entry == null) {
                        failed();
                    } else {
                        ready(entry.bytes());
                    }
                },
                zipError: failed
            });
        } else if (upload.key.indexOf("directory:") === 0) {
            const zipOut = new ZipWriter();
            const level = this.configuration.compressionLevel;
            new HomeZipWriter(level === undefined ? 1 : level).writeHomeZipEntries(zipOut, "", content, {
                contentSaved: (): void => ready(zipOut.toBytes(new Date(0))),
                contentError: failed
            });
        } else {
            BackendHomeRecorder.readBytes(upload.key.indexOf("zip:") === 0 ? URLContent.fromURL(content.getJAREntryURL()) : content, ready, failed);
        }
    }

    /**
     * Reads the bytes of <code>content</code> (<code>failed</code> if its URL can't be read).
     */
    private static readBytes(content: URLContent, ready: (bytes: Uint8Array) => void, failed: () => void): void {
        content.getStreamURL({
            urlReady: (url: string): void => {
                try {
                    const request = new XMLHttpRequest();
                    request.open("GET", url, true);
                    request.responseType = "arraybuffer";
                    request.timeout = ZIPTools.REQUEST_TIMEOUT;
                    request.addEventListener("load", (): void => {
                        if ((request.status === 200 || request.status === 0) && request.response != null) {
                            ready(new Uint8Array(request.response));
                        } else {
                            failed();
                        }
                    });
                    request.addEventListener("error", failed);
                    request.addEventListener("timeout", failed);
                    request.send();
                } catch (ex) {
                    failed();
                }
            },
            urlError: failed
        });
    }

    /**
     * Returns the extension and the media type the backend stores <code>bytes</code> as (the kinds of the contract: PNG, JPEG, zip, 3DS, and the text of OBJ,
     * MTL and DAE), or null for any other data.
     */
    private static kindOf(bytes: Uint8Array): {extension: string; type: string} | null {
        const is = (...prefix: number[]): boolean => bytes.length >= prefix.length && prefix.every((value: number, index: number): boolean => bytes[index] === value);
        if (is(0x89, 0x50, 0x4E, 0x47)) {
            return {extension: "png", type: "image/png"};
        } else if (is(0xFF, 0xD8, 0xFF)) {
            return {extension: "jpg", type: "image/jpeg"};
        } else if (is(0x50, 0x4B, 0x03, 0x04)) {
            return {extension: "zip", type: "application/zip"};
        } else if (is(0x4D, 0x4D)) {
            return {extension: "3ds", type: "application/octet-stream"};
        } else if (is(0x47, 0x49, 0x46, 0x38) || is(0x42, 0x4D) || is(0x52, 0x49, 0x46, 0x46)) {
            // GIF, BMP and WebP are images the contract has no kind for: they are not read as text
            return null;
        }
        let text = "";
        for (let i = 0; i < bytes.length; i++) {
            if (bytes[i] === 0) {
                return null;
            }
            if (i < 4096) {
                text += String.fromCharCode(bytes[i]);
            }
        }
        if (bytes.length === 0) {
            return null;
        } else if (text.indexOf("<COLLADA") >= 0) {
            return {extension: "dae", type: "text/xml"};
        } else if (/^\s*newmtl\b/m.test(text)) {
            return {extension: "mtl", type: "text/plain"};
        }
        return {extension: "obj", type: "text/plain"};
    }

    private static hexOf(bytes: Uint8Array): string {
        let hex = "";
        for (let i = 0; i < bytes.length; i++) {
            hex += (bytes[i] < 16 ? "0" : "") + bytes[i].toString(16);
        }
        return hex;
    }

    /**
     * Returns what tells the user which file <code>content</code> is: the name of the piece that uses it (from <code>pieceNames</code>, by URL) and the end of its URL,
     * with the zip it is an entry of (<code>legacy.sh3x!/0</code>).
     */
    private static labelOf(content: URLContent, pieceNames: Map<string, string>): string {
        const url = content.getURL();
        const last = (path: string): string => {
            const name = path.substring(path.lastIndexOf("/") + 1);
            return name.length > 0 ? name : path;
        };
        let path = last(url);
        if (content.isJAREntry()) {
            path = last(content.getJAREntryURL()) + "!/" + content.getJAREntryName();
        }
        const piece = pieceNames.get(url);
        return (piece === undefined ? path : piece + ": " + path).substring(0, 100);
    }

    /**
     * Gives to <code>pieceNames</code> the name of the piece (of a group, its pieces too) for the URL of each content it uses.
     */
    private static pieceNamesOf(furniture: HomePieceOfFurniture[], pieceNames: Map<string, string>): void {
        for (let i = 0; i < furniture.length; i++) {
            const piece = furniture[i];
            const name = piece.getName();
            const used = [piece.getIcon(), piece.getPlanIcon(), piece.getModel()];
            for (let j = 0; j < used.length; j++) {
                const content = used[j];
                if (name != null && content instanceof URLContent && !pieceNames.has(content.getURL())) {
                    pieceNames.set(content.getURL(), name);
                }
            }
            if (piece instanceof HomeFurnitureGroup) {
                BackendHomeRecorder.pieceNamesOf(piece.getFurniture(), pieceNames);
            }
        }
    }

    private static isRecord(value: unknown): value is {[key: string]: unknown} {
        return typeof value === "object" && value != null && !Array.isArray(value);
    }

    private static positiveIntegerOf(json: unknown, field: string): number | null {
        const value = BackendHomeRecorder.isRecord(json) ? json[field] : undefined;
        return typeof value === "number" && Math.floor(value) === value && value > 0 && value <= 9007199254740991 ? value : null;
    }

    private static textOf(json: unknown, field: string): string | null {
        const value = BackendHomeRecorder.isRecord(json) ? json[field] : undefined;
        return typeof value === "string" ? value : null;
    }

    /**
     * Returns <code>url</code> resolved against the file URL if it is an http or https URL of the page's origin, else null.
     */
    private sameOriginUrl(url: string): string | null {
        const file = new URL(this.settings.urls.file);
        try {
            const resolved = new URL(url, file.href);
            return (resolved.protocol === "http:" || resolved.protocol === "https:") && resolved.origin === file.origin ? resolved.href : null;
        } catch (ex) {
            return null;
        }
    }
}

namespace BackendHomeRecorder {
    /** Turns the bytes of an image that is neither a PNG nor a JPEG into the bytes of one (PNG, or JPEG for an opaque image), or null when the browser can't decode them. */
    export type ImageEncoder = (bytes: Uint8Array, done: (encoded: Uint8Array | null) => void) => void;

    /** What <code>readDesign</code> tells: the home, that the design has no file, that the login ended, or the error that stopped the reading. */
    export interface ReadObserver {
        homeLoaded(home: Home): void;
        noFile(): void;
        sessionEnded(): void;
        homeError(error: Error): void;
    }

    /** A save's answer 409: a lock held by someone else, or a newer stored file (see <code>BackendSession.classify</code>). */
    export type Conflict = Extract<BackendOutcome, {kind: "conflict"}>;

    /**
     * What a save tells when it does not succeed: the login ended (the work stays in the page and in the recovery), a conflict, the host's refusal (its message, empty when
     * it gave none, with the HTTP status 413 or 422), or a failure (a text in the page's language, ready to show).
     */
    export interface Failures {
        conflict(outcome: Conflict): void;
        sessionEnded(): void;
        refused(message: string, status: number): void;
        failed(message: string): void;
    }

    /** What <code>writeDesign</code> tells: the id of the file saved, or one of the <code>Failures</code>. */
    export interface WriteObserver extends Failures {
        homeSaved(fileId: number): void;
    }

    /** Two files of a design to compare with the open home (<code>base</code>, the one it started from, null for none; <code>newer</code>), and where and how the result is saved. */
    export interface Comparing {
        base: string | null;
        newer: string;
        url: string;
        headers: Record<string, string>;
    }

    /** What <code>compare</code> tells: the comparison, or one of the <code>Failures</code>. */
    export interface CompareObserver extends Failures {
        compared(comparison: HomeComparison): void;
    }

    /** What <code>storeResource</code> tells: the file name the backend stores the resource as (<code>&lt;sha256&gt;.&lt;ext&gt;</code>), or the HTTP status (0 when none) and the text of a failure. */
    export interface ResourceObserver {
        stored(name: string): void;
        failed(status: number, message: string): void;
    }

    /** What <code>promote</code> tells: the editor URL of the new design (on the page's origin), or one of the <code>Failures</code>. */
    export interface PromoteObserver extends Failures {
        promoted(editorUrl: string): void;
    }

    /**
     * The reader of a design's file: a content may be a stored resource (<code>resources/&lt;sha256&gt;.&lt;ext&gt;</code>, or
     * <code>jar:resources/&lt;sha256&gt;.&lt;ext&gt;!/&lt;entry&gt;</code>, read from the resource base), an entry of the file (any other relative name, as Java's) or,
     * for a home saved before the backend, a file of the page's own catalogue, or a stored resource by its whole address; any other absolute URL is refused, naming it (carry item 111).
     */
    export class Handler extends ComputerFileHomeXMLHandler {
        private readonly resourcePrefix: string;
        private readonly resourceBase: string;

        public constructor(catalogueUrl: string, resourcePrefix: string, resourceBase: string) {
            super(catalogueUrl, new URL(resourceBase, document.baseURI).href);
            this.resourcePrefix = resourcePrefix;
            this.resourceBase = resourceBase;
        }

        protected parseContent(elementName: string | null, attributes: Map<string, string>, attributeName: string): Content | null {
            const value = attributes.get(attributeName);
            if (value !== undefined) {
                const jar = value.indexOf("jar:" + this.resourcePrefix) === 0;
                if (jar || value.indexOf(this.resourcePrefix) === 0) {
                    const start = jar ? "jar:".length + this.resourcePrefix.length : this.resourcePrefix.length;
                    const end = jar ? value.indexOf("!/") : value.length;
                    const file = end < 0 ? "" : value.substring(start, end);
                    if (!BackendHomeRecorder.STORED_NAME.test(file)) {
                        throw new Error("The file refers to a resource that is not stored by its hash: " + value);
                    }
                    return URLContent.fromURL(jar ? "jar:" + this.resourceBase + file + value.substring(end) : this.resourceBase + file);
                }
            }
            return super.parseContent(elementName, attributes, attributeName);
        }
    }
}
