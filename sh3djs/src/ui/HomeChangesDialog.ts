/*
 * HomeChangesDialog.ts
 *
 * Written for sweethome3djs-ts (2026-12-27, no Java original): the dialog of the changes of a newer version, which a person ticks one by one. Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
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
 * The dialog of what a newer version of a design changed (<code>HomeComparison</code>): a check box for each change, by kind. Ticking one ticks what it needs, unticking one
 * unticks what needs it, and the line of a change says why. Every name comes from the designs and is put in as text. Tested by tests/unit/page/HomeChangesDialog.test.mjs and,
 * in Chromium, by tests/e2e/backend-pull.spec.ts.
 */
class HomeChangesDialog {
    private static readonly MAX_NAME: number = 60;

    private readonly preferences: UserPreferences;
    private readonly comparison: HomeComparison;
    private readonly dialog: JSDialog;
    private readonly rows: HomeChangesDialog.Row[] = [];
    private ticks: string[];

    /**
     * @param template the page's <code>backend-changes-template</code>: a <code>message</code> and the place of the <code>changes</code>
     * @param save told the ticked changes when the person saves with them
     */
    public constructor(preferences: UserPreferences, template: HTMLTemplateElement, comparison: HomeComparison, save: (ticks: string[]) => void) {
        const texts = BackendTexts.get(preferences.getLanguage());
        this.preferences = preferences;
        this.comparison = comparison;
        this.ticks = comparison.initialTicks();
        this.dialog = new JSDialog(preferences, texts.changesTitle, template, {size: "medium", applier: (): void => save(this.ticks)});
        this.part("message").textContent = comparison.changes.length > 0 ? texts.changesMessage : texts.noChanges;
        this.relabel(".dialog-ok-button", texts.saveChanges);
        this.relabel(".dialog-cancel-button", texts.keepEditing);
        const list = this.part("changes");
        let kind: string | null = null;
        for (const change of comparison.changes) {
            if (change.kind !== kind) {
                kind = change.kind;
                list.appendChild(Dom.element("h3", {}, [HomeChangesDialog.kindText(texts, change.kind)]));
            }
            list.appendChild(this.addRow(texts, change));
        }
        this.update(texts);
    }

    public displayView(): void {
        this.dialog.displayView();
    }

    private part(name: string): HTMLElement {
        const element = this.dialog.getElement(name);
        if (element == null) {
            throw new IllegalStateError("The changes template has no element named " + name);
        }
        return element;
    }

    private relabel(selector: string, text: string): void {
        const button = this.dialog.findElement(selector);
        if (button != null) {
            button.textContent = text;
        }
    }

    private addRow(texts: BackendTexts.Texts, change: HomeComparison.Change): HTMLElement {
        const box = Dom.element("input", {type: "checkbox", dataName: change.id});
        const need = Dom.element("span", {className: "backend-changes-note"});
        const lines: (Node | string)[] = [this.lineOf(texts, change)];
        const notes: string[] = [];
        if (change.alsoMine) {
            notes.push(texts.alsoMine);
        }
        if (change.losing > 0) {
            notes.push(BackendTexts.format(texts.losing, {count: String(change.losing)}));
        }
        if (change.bringsLevel != null) {
            notes.push(BackendTexts.format(texts.bringsLevel, {name: change.bringsLevel}));
        }
        for (const note of notes) {
            lines.push(Dom.element("span", {className: "backend-changes-note"}, [note]));
        }
        lines.push(need);
        this.dialog.registerEventListener(box, "change", (): void => {
            this.ticks = box.checked ? this.comparison.tick(this.ticks, change.id) : this.comparison.untick(this.ticks, change.id);
            this.update(texts);
        });
        this.rows.push({id: change.id, box, need});
        return Dom.element("label", {}, [box, Dom.element("span", {}, lines)]);
    }

    /** Shows the ticks, and beside each ticked change the first other one that needs it. */
    private update(texts: BackendTexts.Texts): void {
        for (const row of this.rows) {
            const needing = this.comparison.neededBy(this.ticks, row.id);
            row.box.checked = this.ticks.indexOf(row.id) >= 0;
            row.need.textContent = needing == null ? "" : BackendTexts.format(texts.neededBy, {name: this.nameOf(texts, needing)});
        }
    }

    /** What the change is: "Changed", or "Added: Sofa (Ground floor)". */
    private lineOf(texts: BackendTexts.Texts, change: HomeComparison.Change): string {
        const word = change.change === "added" ? texts.added : change.change === "changed" ? texts.changed : texts.deleted;
        if (change.kind === "environment" || change.kind === "compass") {
            return word;
        }
        return word + ": " + this.nameOf(texts, change) + (change.level == null ? "" : " (" + change.level + ")");
    }

    /** The name of the object, or its length when it has none. */
    private nameOf(texts: BackendTexts.Texts, change: HomeComparison.Change): string {
        const name = change.name == null ? "" : change.name.trim();
        if (name.length > HomeChangesDialog.MAX_NAME) {
            return name.substring(0, HomeChangesDialog.MAX_NAME) + "…";
        }
        if (name.length > 0) {
            return name;
        }
        return change.length == null ? texts.noName : this.preferences.getLengthUnit().getFormatWithUnit().format(change.length);
    }

    private static kindText(texts: BackendTexts.Texts, kind: HomeComparison.Change["kind"]): string {
        const words: Record<HomeComparison.Change["kind"], string> = {
            environment: texts.kindEnvironment, compass: texts.kindCompass, level: texts.kindLevel, furniture: texts.kindFurniture, wall: texts.kindWall, room: texts.kindRoom,
            polyline: texts.kindPolyline, dimensionLine: texts.kindDimensionLine, label: texts.kindLabel, camera: texts.kindCamera
        };
        return words[kind];
    }
}

namespace HomeChangesDialog {
    export interface Row {
        id: string;
        box: HTMLInputElement;
        need: HTMLElement;
    }
}
