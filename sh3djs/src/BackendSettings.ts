/*
 * BackendSettings.ts
 *
 * Written for sweethome3djs-ts (2026-12-24, docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, no Java original): the settings a host page gives
 * the editor to work as a design of its backend (docs/superpowers/specs/2026-12-12-editor-conversion-design.md, section 5). Sweet Home 3D,
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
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
 * The settings of a design opened from a backend, as the page's <code>editor-config</code> block gives them (its <code>backend</code> member), checked
 * by {@link BackendSettings.read}: the design's id and name, the CSRF token and its header, the file the page opened, why the design is read-only if
 * it is, the lock's ping interval, the prefix of the stored resources and the endpoints (absolute URLs of the page's own origin).
 * Tested by tests/unit/page/BackendSettings.test.mjs.
 */
interface BackendSettings {
    /** The id the host gives the design. */
    designId: number;
    /** The name shown as the home's name. */
    designName: string;
    csrfToken: string;
    /** The HTTP header that carries the token of every write. */
    csrfHeader: string;
    /** The id of the stored file the page opened, null for a design with no file yet. */
    currentFile: number | null;
    /** Why the design cannot be saved, null when it can. */
    readOnly: BackendSettings.ReadOnly | null;
    /** Whether "Save as" may make a new design. */
    canCreate: boolean;
    /** Seconds between two lock renewals. */
    pingSeconds: number;
    /** The path segment and slash the stored resources' relative names start with, <code>resources/</code> by default. */
    resourcePrefix: string;
    /** How a project's copy of a library design stands towards it, null for a design that is no copy. */
    copy: BackendSettings.Copy | null;
    /** The way back to the host: a button of the tool bar with the host's own words; null without one. */
    exit: BackendSettings.Exit | null;
    /** The tabs that share out the furniture catalogue, with the host's own words; null for one list. */
    catalogTabs: BackendSettings.CatalogTab[] | null;
    urls: BackendSettings.Urls;
}

namespace BackendSettings {
    /** Why a design is read-only: the user's rights, a frozen design, or the lock another user holds. */
    export type ReadOnlyReason = "rights" | "frozen" | "lock";

    /** A read-only design: <code>holder</code> and <code>since</code> (ISO 8601) are set exactly for a lock. */
    export interface ReadOnly {
        reason: ReadOnlyReason;
        holder: string | null;
        since: string | null;
    }

    /**
     * A copy of a library design: it follows it (each version published replaces the copy's file) until its first save, made from the published version
     * <code>base</code>; <code>latest</code> is the library's last one.
     */
    export interface Copy {
        following: boolean;
        base: number;
        latest: number;
    }

    /** Where the button back to the host goes, and what it says. */
    export interface Exit {
        url: string;
        label: string;
    }

    /** A tab of the furniture catalogue: the pieces whose id starts with <code>prefix</code>, or with null, in one tab, the pieces of no other. */
    export interface CatalogTab {
        label: string;
        prefix: string | null;
    }

    /** The endpoints, resolved against the page's URL. */
    export interface Urls {
        file: string;
        lock: string;
        lockRelease: string;
        resources: string;
        preferences: string;
        list: string;
        login: string;
        /** The endpoint of "Save as", null when the design cannot be copied. */
        promote: string | null;
        /** Where the versions the library of a copy published are read (<code>?version=</code>), null when the design is no copy. */
        library: string | null;
        /** Where a copy that took changes of its library is saved, null when the design is no copy. */
        pull: string | null;
    }

    const DEFAULT_CSRF_HEADER: string = "X-CSRF-TOKEN";
    const DEFAULT_PING_SECONDS: number = 10;
    const DEFAULT_RESOURCE_PREFIX: string = "resources/";
    const MAX_SAFE_INTEGER: number = 9007199254740991;
    const CSRF_TOKEN = /^[A-Za-z0-9._~+\/=-]{1,200}$/;
    const HTTP_TOKEN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
    const RESOURCE_PREFIX = /^[a-z0-9_-]+\/$/;
    const ISO_8601 = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/;
    const READ_ONLY_RULE = "must be null or {reason: rights, frozen or lock, holder, since}";
    const REASONS: string[] = ["rights", "frozen", "lock"];

    function fail(field: string, rule: string): IllegalArgumentError {
        return new IllegalArgumentError("BackendSettings: " + field + " " + rule);
    }

    function isRecord(value: unknown): value is {[key: string]: unknown} {
        return typeof value === "object" && value != null && !Array.isArray(value);
    }

    function isPositiveSafeInteger(value: unknown): value is number {
        return typeof value === "number" && Math.floor(value) === value && value > 0 && value <= MAX_SAFE_INTEGER;
    }

    function textOf(field: string, value: unknown, maxLength: number): string {
        if (typeof value !== "string" || value.length < 1 || value.length > maxLength) {
            throw fail(field, "must be a text of 1 to " + maxLength + " characters");
        }
        return value;
    }

    function resolveUrl(field: string, value: unknown, page: URL): string {
        if (typeof value !== "string" || value.length === 0) {
            throw fail(field, "must be a URL");
        }
        let url: URL;
        try {
            url = new URL(value, page.href);
        } catch (ex) {
            throw fail(field, "must be a URL");
        }
        if ((url.protocol !== "http:" && url.protocol !== "https:") || url.origin !== page.origin) {
            throw fail(field, "must be a URL of the page's own origin");
        }
        return url.href;
    }

    function readOnlyOf(value: unknown): ReadOnly | null {
        if (value === undefined) {
            throw fail("readOnly", READ_ONLY_RULE);
        }
        if (value == null) {
            return null;
        }
        if (!isRecord(value) || typeof value.reason !== "string" || REASONS.indexOf(value.reason) < 0) {
            throw fail("readOnly", READ_ONLY_RULE);
        }
        const reason = value.reason as ReadOnlyReason;
        if (reason === "lock") {
            const since = textOf("readOnly.since", value.since, 64);
            if (!ISO_8601.test(since) || isNaN(Date.parse(since))) {
                throw fail("readOnly.since", "must be an ISO 8601 date and time");
            }
            return {reason, holder: textOf("readOnly.holder", value.holder, 200), since};
        }
        if (value.holder != null || value.since != null) {
            throw fail("readOnly", "holder and since must be null unless the reason is lock");
        }
        return {reason, holder: null, since: null};
    }

    function copyOf(value: unknown): Copy | null {
        if (value == null) {
            return null;
        }
        if (!isRecord(value) || typeof value.following !== "boolean" || !isPositiveSafeInteger(value.base) || !isPositiveSafeInteger(value.latest) || value.base > value.latest) {
            throw fail("copy", "must be null or {following, base, latest}, the base version not after the latest");
        }
        return {following: value.following, base: value.base, latest: value.latest};
    }

    function exitOf(value: unknown, page: URL): Exit | null {
        if (value == null) {
            return null;
        }
        if (!isRecord(value)) {
            throw fail("exit", "must be null or {url, label}");
        }
        return {url: resolveUrl("exit.url", value.url, page), label: textOf("exit.label", value.label, 60)};
    }

    function catalogTabsOf(value: unknown): CatalogTab[] | null {
        if (value == null) {
            return null;
        }
        const rule = "must be null or 2 to 6 of {label, prefix}, exactly one with the prefix null";
        if (!Array.isArray(value) || value.length < 2 || value.length > 6) {
            throw fail("catalogTabs", rule);
        }
        const given: unknown[] = value;
        const tabs = given.map((tab: unknown): CatalogTab => {
            if (!isRecord(tab)) {
                throw fail("catalogTabs", rule);
            }
            return {label: textOf("catalogTabs.label", tab.label, 40), prefix: tab.prefix !== undefined && tab.prefix == null ? null : textOf("catalogTabs.prefix", tab.prefix, 100)};
        });
        if (tabs.filter((tab: CatalogTab): boolean => tab.prefix == null).length !== 1) {
            throw fail("catalogTabs", rule);
        }
        return tabs;
    }

    /**
     * Returns the settings of <code>json</code> (the <code>backend</code> member of the page's configuration), its URLs resolved against
     * <code>pageUrl</code>.
     * @throws IllegalArgumentError naming the first field that is missing or wrong
     */
    export function read(json: unknown, pageUrl: string): BackendSettings {
        let page: URL;
        try {
            page = new URL(pageUrl);
        } catch (ex) {
            throw fail("pageUrl", "must be a URL");
        }
        if (!isRecord(json)) {
            throw fail("backend", "must be an object");
        }
        const designId = json.designId;
        if (!isPositiveSafeInteger(designId)) {
            throw fail("designId", "must be a positive safe integer");
        }
        const designName = textOf("designName", json.designName, 200);
        const csrfToken = json.csrfToken;
        if (typeof csrfToken !== "string" || !CSRF_TOKEN.test(csrfToken)) {
            throw fail("csrfToken", "must be 1 to 200 characters of A-Z a-z 0-9 . _ ~ + / = -");
        }
        const csrfHeader = json.csrfHeader === undefined ? DEFAULT_CSRF_HEADER : json.csrfHeader;
        if (typeof csrfHeader !== "string" || !HTTP_TOKEN.test(csrfHeader)) {
            throw fail("csrfHeader", "must be an HTTP header name");
        }
        const storedFile = json.currentFile;
        let currentFile: number | null = null;
        if (isPositiveSafeInteger(storedFile)) {
            currentFile = storedFile;
        } else if (storedFile != null) {
            throw fail("currentFile", "must be a positive safe integer or null");
        }
        const readOnly = readOnlyOf(json.readOnly);
        const copy = copyOf(json.copy);
        const exit = exitOf(json.exit, page);
        const catalogTabs = catalogTabsOf(json.catalogTabs);
        const canCreate = json.canCreate;
        if (typeof canCreate !== "boolean") {
            throw fail("canCreate", "must be true or false");
        }
        const pingSeconds = json.pingSeconds === undefined ? DEFAULT_PING_SECONDS : json.pingSeconds;
        if (typeof pingSeconds !== "number" || Math.floor(pingSeconds) !== pingSeconds || pingSeconds < 1 || pingSeconds > 600) {
            throw fail("pingSeconds", "must be an integer from 1 to 600");
        }
        const resourcePrefix = json.resourcePrefix === undefined ? DEFAULT_RESOURCE_PREFIX : json.resourcePrefix;
        if (typeof resourcePrefix !== "string" || !RESOURCE_PREFIX.test(resourcePrefix)) {
            throw fail("resourcePrefix", "must be one path segment and a slash, as resources/");
        }
        const urls = json.urls;
        if (!isRecord(urls)) {
            throw fail("urls", "must be an object");
        }
        const file = resolveUrl("urls.file", urls.file, page);
        const lock = resolveUrl("urls.lock", urls.lock, page);
        const lockRelease = resolveUrl("urls.lockRelease", urls.lockRelease, page);
        const resources = resolveUrl("urls.resources", urls.resources, page);
        const preferences = resolveUrl("urls.preferences", urls.preferences, page);
        const list = resolveUrl("urls.list", urls.list, page);
        const login = resolveUrl("urls.login", urls.login, page);
        let promote: string | null = null;
        if (canCreate) {
            promote = resolveUrl("urls.promote", urls.promote, page);
        } else if (urls.promote != null) {
            throw fail("urls.promote", "must be null when canCreate is false");
        }
        const library = urls.library == null ? null : resolveUrl("urls.library", urls.library, page);
        const pull = urls.pull == null ? null : resolveUrl("urls.pull", urls.pull, page);
        return {
            designId, designName, csrfToken, csrfHeader, currentFile, readOnly, canCreate, pingSeconds, resourcePrefix, copy, exit, catalogTabs,
            urls: {file, lock, lockRelease, resources, preferences, list, login, promote, library, pull}
        };
    }
}
