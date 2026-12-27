/*
 * BackendBanner.ts
 *
 * Written for sweethome3djs-ts (2026-12-25, docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, Task 8, no Java original): the banner a design opened from a backend shows at the
 * bottom of the page: why it is read-only, that its lock was taken by someone else or may lapse, that a newer file was stored, that the login ended, that unsaved work was recovered
 * (docs/superpowers/specs/2026-12-12-editor-conversion-design.md, section 5; ruling P6-J). The page's session listener (a composite in SweetHome3DJSApplication.js, which also opens the log-in dialog) forwards to it, with the methods of
 * <code>BackendSessionListener</code>: a lost or failed lock is told as it happens, before the next save. Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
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
 * The banner: one line of plain text for each thing the person should know, in the order they came, each with a button that closes it except the read-only line (the
 * design stays read-only). A line is a text node of a <code>span</code>: a holder's name or a time from the backend is never read as markup. What each line says is decided by
 * <code>BackendTexts</code>; the e2e suite runs the banner (tests/e2e/backend-session.spec.ts).
 */
class BackendBanner extends JSComponent implements BackendSessionListener {
    /** The lines shown, by kind: a line of a kind already shown is replaced. */
    private readonly lines: BackendBanner.Line[] = [];

    /**
     * @param template the page's <code>backend-banner-template</code>: the element named <code>lines</code> holds the lines
     */
    public constructor(preferences: UserPreferences, template: HTMLTemplateElement) {
        super(preferences, template);
        const element = this.getHTMLElement();
        element.classList.add("backend-banner");
        element.setAttribute("role", "status");
        // inside the pane of the views (the lighting bar's parent), so that it stays within the 3D view's own width and covers no other control; a page without it keeps it on the body
        const pane = document.getElementById("plan-3D-view-pane");
        (pane != null ? pane : document.body).appendChild(element);
    }

    /** Tells why the design is read-only. */
    public showReadOnly(readOnly: BackendSettings.ReadOnly): void {
        this.show("read-only", BackendTexts.readOnlyLine(this.texts(), readOnly), false);
    }

    /** Another user holds the lock: the page keeps the unsaved work, and a save will be refused. */
    public lockLost(holder: string | null, since: string | null): void {
        this.show("lock-lost", BackendTexts.conflictText(this.texts(), "lock", holder, since).message, true);
    }

    /** The login ended: the unsaved work is kept, and the person logs in again. */
    public sessionEnded(): void {
        this.show("session-ended", this.texts().sessionEndedMessage, true);
    }

    /** A newer file than the one the page holds was stored: another save, or the <code>version</code> the library published. */
    public newerFile(fileId: number, version: number | null): void {
        this.show("newer-file", version == null ? this.texts().newerFile : BackendTexts.format(this.texts().newerVersion, {version: String(version)}), true);
    }

    /** The library published versions since <code>version</code>, the one this copy was made from: a button runs <code>compare</code>. */
    public libraryChanged(version: number, compare: () => void): void {
        this.show("library-changed", BackendTexts.format(this.texts().libraryChanged, {version: String(version)}), true, {text: this.texts().compare, run: compare});
    }

    /** A lock renewal got no usable answer: the lock may lapse. */
    public renewalFailed(status: number): void {
        this.show("renewal-failed", BackendTexts.renewalLine(this.texts(), status), true);
    }

    /** A renewal was answered: what a failed one told is over. */
    public renewed(): void {
        this.remove("renewal-failed");
    }

    /** Work found in this browser was recovered. */
    public recovered(): void {
        this.show("recovered", this.texts().recovered, true);
    }

    private texts(): BackendTexts.Texts {
        return BackendTexts.get(this.getUserPreferences().getLanguage());
    }

    private indexOf(kind: BackendBanner.Kind): number {
        for (let i = 0; i < this.lines.length; i++) {
            if (this.lines[i].kind === kind) {
                return i;
            }
        }
        return -1;
    }

    private show(kind: BackendBanner.Kind, text: string, dismissible: boolean, action: BackendBanner.Action | null = null): void {
        const index = this.indexOf(kind);
        if (index >= 0) {
            this.lines[index] = {kind, text, dismissible, action};
        } else {
            this.lines.push({kind, text, dismissible, action});
        }
        this.render();
    }

    private remove(kind: BackendBanner.Kind): void {
        const index = this.indexOf(kind);
        if (index >= 0) {
            this.lines.splice(index, 1);
            this.render();
        }
    }

    /** Puts the lines in the page: a text for each, a close button for those that may be closed; the banner shows only while it has a line. */
    private render(): void {
        const container = this.getElement("lines");
        if (container == null) {
            throw new IllegalStateError("The banner template has no element named lines");
        }
        Dom.clear(container);
        const close = ResourceAction.getLocalizedLabelText(this.getUserPreferences(), "InternalFrameTitlePane", "closeButtonAccessibleName");
        for (const line of this.lines) {
            const row = Dom.element("div", {className: "backend-banner-line", dataName: line.kind}, [Dom.element("span", {}, [line.text])]);
            if (line.action != null) {
                const action = Dom.element("button", {className: "backend-banner-action"}, [line.action.text]);
                action.addEventListener("click", line.action.run);
                row.appendChild(action);
            }
            if (line.dismissible) {
                const button = Dom.element("button", {className: "backend-banner-close", ariaLabel: close, title: close}, ["\u00d7"]);
                button.addEventListener("click", (): void => this.remove(line.kind));
                row.appendChild(button);
            }
            container.appendChild(row);
        }
        const element = this.getHTMLElement();
        if (this.lines.length > 0) {
            element.classList.add("visible");
        } else {
            element.classList.remove("visible");
        }
    }
}

namespace BackendBanner {
    /** What a line is about; a new line of a kind replaces the one of that kind. */
    export type Kind = "read-only" | "lock-lost" | "session-ended" | "newer-file" | "renewal-failed" | "recovered" | "library-changed";

    /** A button of a line, before the one that closes it. */
    export interface Action {
        text: string;
        run: () => void;
    }

    export interface Line {
        kind: Kind;
        text: string;
        dismissible: boolean;
        action: Action | null;
    }
}
