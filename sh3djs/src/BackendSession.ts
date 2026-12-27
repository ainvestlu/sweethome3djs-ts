/*
 * BackendSession.ts
 *
 * Written for sweethome3djs-ts (2026-12-24, docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, no Java original): the session of a design with its backend: the edit lock, taken, renewed after real input and released, and the reading of every answer
 * (docs/superpowers/specs/2026-12-12-editor-conversion-design.md, section 5). Sweet Home 3D, Copyright (c) 2024 Space Mushrooms
 * <info@sweethome3d.com> (the code it extends).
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

/** What the backend answered: the HTTP status (0 when no answer came), its <code>Content-Type</code> and its body as text. */
interface BackendResponse {
    status: number;
    contentType: string;
    text: string;
}

/**
 * What an answer means for the editor. <code>ok</code> carries the parsed JSON; <code>session-ended</code> (401, 419) asks to log in again;
 * <code>conflict</code> (409) is a lock held by someone else (<code>lock</code>, also when the answer names no error, as the lock endpoint's) or a newer stored file (<code>stale</code>); <code>refused</code> (413, 422) carries the status and the host's message
 * (empty when it gave none); <code>failed</code> is anything else (a 500 page, a body that is not JSON, no answer).
 */
type BackendOutcome =
    {kind: "ok", json: unknown}
    | {kind: "session-ended"}
    | {kind: "conflict", error: "lock" | "stale", current: number | null, holder: string | null, since: string | null}
    | {kind: "refused", status: 413 | 422, message: string}
    | {kind: "failed", status: number};

/** How a request reaches the backend: <code>send</code> calls <code>done</code> once, with status 0 when no answer came; <code>beacon</code> is <code>navigator.sendBeacon</code>. */
interface BackendTransport {
    send(method: "GET" | "HEAD" | "POST", url: string, body: Blob | null, headers: Record<string, string>, done: (response: BackendResponse) => void): void;
    beacon(url: string, form: FormData): boolean;
}

/** The session's clock and timers (the page's, or a test's). */
interface BackendClock {
    now(): number;
    setTimeout(task: () => void, ms: number): number;
    clearTimeout(id: number): void;
}

/** What the session tells the editor. */
interface BackendSessionListener {
    /** Another user holds the lock (a 409 to a renewal): the editor goes read-only and keeps the unsaved work. */
    lockLost(holder: string | null, since: string | null): void;
    /** The login ended (401 or 419), told once: the unsaved work stays in the recovery and the user logs in again. */
    sessionEnded(): void;
    /** A renewal found a stored file newer than the one the page holds, told once for each file id; <code>version</code> is its number when it is a version the library published. */
    newerFile(fileId: number, version: number | null): void;
    /**
     * A renewal got no usable answer (<code>status</code> 0 when none came, else the HTTP status, 500 for example): the lock may lapse. The session asks again at the next interval
     * whatever the user does, so a passing failure heals itself; nothing is lost, as a save is refused (409) if someone took the lock meanwhile. Optional: the editor may show a banner.
     */
    renewalFailed?(status: number): void;
    /** A renewal was answered (200): the lock is held, and what a failed renewal told is over. Optional: the editor may take its banner down. */
    renewed?(): void;
}

/**
 * The edit lock of a design. <code>start</code> takes it with one <code>POST</code>; while the user is working (<code>noteInput</code>, called on real pointer or
 * keyboard input) the next interval renews it, and an interval with no input sends nothing, so a forgotten tab lets the lock expire. A read-only
 * design takes no lock and pings no one. <code>stop</code> releases it with a beacon. <code>BackendSession.classify</code> reads every answer
 * of the backend, whatever the request: it never parses anything but JSON, and a 401, 419 or 409 never loses the work (Review Focus 1 and 4 of the plan).
 * Tested by tests/unit/page/BackendSession.test.mjs.
 */
class BackendSession {
    private static readonly MAX_MESSAGE: number = 300;
    private static readonly MAX_NAME: number = 200;
    /** The longest a request may take, the same limit as the reading of an archive (<code>ZIPTools.REQUEST_TIMEOUT</code>). */
    public static readonly TIMEOUT: number = ZIPTools.REQUEST_TIMEOUT;

    /** The page's <code>XMLHttpRequest</code> and <code>navigator.sendBeacon</code>. */
    public static readonly XHR_TRANSPORT: BackendTransport = {
        send(method: "GET" | "HEAD" | "POST", url: string, body: Blob | null, headers: Record<string, string>, done: (response: BackendResponse) => void): void {
            const request = new XMLHttpRequest();
            request.open(method, url, true);
            request.timeout = BackendSession.TIMEOUT;
            for (const name of Object.keys(headers)) {
                request.setRequestHeader(name, headers[name]);
            }
            request.addEventListener("load", (): void => {
                const contentType = request.getResponseHeader("Content-Type");
                done({status: request.status, contentType: contentType == null ? "" : contentType, text: request.responseText});
            });
            const noAnswer = (): void => done({status: 0, contentType: "", text: ""});
            request.addEventListener("error", noAnswer);
            request.addEventListener("timeout", noAnswer);
            request.addEventListener("abort", noAnswer);
            request.send(body);
        },
        beacon(url: string, form: FormData): boolean {
            return navigator.sendBeacon(url, form);
        }
    };

    private readonly settings: BackendSettings;
    private readonly transport: BackendTransport;
    private readonly clock: BackendClock;
    private readonly listener: BackendSessionListener;
    private readonly startedFrom: (() => number | null) | undefined;
    private started: boolean = false;
    /** Whether a lock may be held: after <code>start</code> of an editable design, until the lock is lost, the login ends or <code>stop</code>. */
    private holding: boolean = false;
    private input: boolean = false;
    private waiting: boolean = false;
    private timer: number | null = null;
    private readonly newerFiles: number[] = [];

    /**
     * @param startedFrom the id of the file the page's next save starts from (<code>BackendHomeRecorder.getCurrentFile</code>), or null for a design with no file: every lock request names it
     *     (<code>X-Started-From</code>, <code>none</code> for null), which is how the backend tells a renewal that a newer file exists (<code>newerFile</code>)
     */
    public constructor(settings: BackendSettings, transport: BackendTransport, clock: BackendClock, listener: BackendSessionListener, startedFrom?: () => number | null) {
        this.settings = settings;
        this.transport = transport;
        this.clock = clock;
        this.listener = listener;
        this.startedFrom = startedFrom;
    }

    /**
     * Returns the headers of every write: the CSRF token under the header the settings name.
     */
    public headers(): Record<string, string> {
        const headers: Record<string, string> = {};
        headers[this.settings.csrfHeader] = this.settings.csrfToken;
        return headers;
    }

    /**
     * Tells the session that the user pressed a key or used the pointer: the next interval renews the lock.
     */
    public noteInput(): void {
        this.input = true;
    }

    /**
     * Takes the lock and starts the intervals. Does nothing for a read-only design, or when already started.
     */
    public start(): void {
        if (this.started || this.settings.readOnly != null) {
            return;
        }
        this.started = true;
        this.holding = true;
        this.schedule();
        this.renew();
    }

    /**
     * Releases the lock with a beacon (the form field <code>_token</code> carries the CSRF token) and stops the intervals; a second call does nothing.
     */
    public stop(): void {
        this.clear();
        if (this.holding) {
            this.holding = false;
            const form = new FormData();
            form.append("_token", this.settings.csrfToken);
            this.transport.beacon(this.settings.urls.lockRelease, form);
        }
    }

    /**
     * Returns what <code>response</code> means (see {@link BackendOutcome}).
     */
    public static classify(response: BackendResponse): BackendOutcome {
        const status = response.status;
        if (status === 401 || status === 419) {
            return {kind: "session-ended"};
        }
        const json = BackendSession.jsonOf(response);
        if (status === 200) {
            return json === undefined ? {kind: "failed", status} : {kind: "ok", json};
        }
        if (status === 409 && BackendSession.isRecord(json) && (json.error === undefined || json.error === "lock" || json.error === "stale")) {
            return {
                kind: "conflict", error: json.error === "stale" ? "stale" : "lock",
                current: BackendSession.positiveIntegerOf(json.current),
                holder: BackendSession.nameOf(json.holder), since: BackendSession.nameOf(json.since)
            };
        }
        if (status === 413 || status === 422) {
            const text = BackendSession.isRecord(json) ? json.message : /^text\/plain\b/i.test(response.contentType) ? response.text : "";
            return {kind: "refused", status, message: typeof text === "string" ? text.substring(0, BackendSession.MAX_MESSAGE) : ""};
        }
        return {kind: "failed", status};
    }

    private static isRecord(value: unknown): value is {[key: string]: unknown} {
        return typeof value === "object" && value != null && !Array.isArray(value);
    }

    /** Returns the JSON of an answer that says it is JSON and is, undefined otherwise: any other body is never parsed. */
    private static jsonOf(response: BackendResponse): unknown {
        if (!/^application\/json\b/i.test(response.contentType)) {
            return undefined;
        }
        try {
            const json: unknown = JSON.parse(response.text);
            return json;
        } catch (ex) {
            return undefined;
        }
    }

    private static positiveIntegerOf(value: unknown): number | null {
        return typeof value === "number" && Math.floor(value) === value && value > 0 ? value : null;
    }

    private static nameOf(value: unknown): string | null {
        return typeof value === "string" ? value.substring(0, BackendSession.MAX_NAME) : null;
    }

    private clear(): void {
        if (this.timer != null) {
            this.clock.clearTimeout(this.timer);
            this.timer = null;
        }
    }

    private schedule(): void {
        this.timer = this.clock.setTimeout((): void => {
            this.timer = null;
            if (this.input && !this.waiting) {
                this.renew();
            }
            if (this.holding) {
                this.schedule();
            }
        }, this.settings.pingSeconds * 1000);
    }

    /** Sends the lock request (taking or renewing it: the same <code>POST</code>) and reads its answer. */
    private renew(): void {
        this.input = false;
        this.waiting = true;
        const headers = this.headers();
        if (this.startedFrom !== undefined) {
            const file = this.startedFrom();
            headers["X-Started-From"] = file == null ? "none" : String(file);
        }
        this.transport.send("POST", this.settings.urls.lock, null, headers, (response: BackendResponse): void => {
            this.waiting = false;
            if (this.holding) {
                this.answered(BackendSession.classify(response));
            }
        });
    }

    private answered(outcome: BackendOutcome): void {
        if (outcome.kind === "session-ended") {
            this.holding = false;
            this.clear();
            this.listener.sessionEnded();
        } else if (outcome.kind === "conflict") {
            this.holding = false;
            this.clear();
            this.listener.lockLost(outcome.holder, outcome.since);
        } else if (outcome.kind === "failed" || outcome.kind === "refused") {
            // Ask again at the next interval, with or without new input: a lock that lapsed unseen must come back as soon as the backend answers
            this.input = true;
            if (this.listener.renewalFailed !== undefined) {
                this.listener.renewalFailed(outcome.status);
            }
        } else if (outcome.kind === "ok") {
            if (this.listener.renewed !== undefined) {
                this.listener.renewed();
            }
            const json = outcome.json;
            if (!BackendSession.isRecord(json)) {
                return;
            }
            const newer = BackendSession.positiveIntegerOf(json.newerFile);
            if (newer != null && this.newerFiles.indexOf(newer) < 0) {
                this.newerFiles.push(newer);
                this.listener.newerFile(newer, BackendSession.positiveIntegerOf(json.newerVersion));
            }
        }
    }
}
