/*
 * HomeComparison.ts
 *
 * Written for sweethome3djs-ts (2026-12-27, no Java original): the changes of a library design a person takes by hand into a project's copy, worked out on the text of the three
 * homes' Home.xml. Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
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
 * What changed between two states of a design (<code>base</code>, the one <code>mine</code> started from, and <code>newer</code>), and <code>mine</code> with the changes that were
 * ticked. Each object <code>Home.xml</code> gives an id (a level, a piece or a group with all it holds, a wall, a room, a polyline, a dimension line, a label, a stored camera) is one
 * change, added, changed or deleted; the environment and the compass are one each. An object is taken whole, never field by field. All the rest (the name, the print setup, the
 * cameras in use) is <code>mine</code>'s. The three texts must come from the same exporter: they are compared as written. Tested by tests/unit/page/HomeComparison.test.mjs.
 */
class HomeComparison {
    /** The kinds of the objects with an id, in the order the exporter writes them. */
    private static readonly KINDS: HomeComparison.Kind[] = ["level", "furniture", "wall", "room", "polyline", "dimensionLine", "label", "camera"];
    private static readonly FURNITURE: string[] = ["pieceOfFurniture", "doorOrWindow", "light", "shelfUnit", "furnitureGroup"];

    /** What the library changed and <code>mine</code> does not have yet, in the order of the file: the deleted objects of a kind after its others. */
    public readonly changes: HomeComparison.Change[] = [];

    private readonly base: HomeComparison.Content;
    private readonly newer: HomeComparison.Content;
    private readonly mine: HomeComparison.Content;
    /** The library's object of each change that is not a deletion, by the change's id. */
    private readonly theirs: Map<string, HomeComparison.Element> = new Map();

    /**
     * @param base the Home.xml <code>mine</code> started from, null when it started from no file
     * @throws SAXException if a text is not well-formed XML
     */
    public constructor(base: string | null, newer: string, mine: string) {
        this.base = HomeComparison.contentOf(base == null ? {name: "home", attributes: [], children: [], text: ""} : HomeComparison.parse(base));
        this.newer = HomeComparison.contentOf(HomeComparison.parse(newer));
        this.mine = HomeComparison.contentOf(HomeComparison.parse(mine));
        this.compareSingle("environment");
        this.compareSingle("compass");
        for (const kind of HomeComparison.KINDS) {
            this.compareKind(kind);
        }
        for (const change of this.changes) {
            this.relate(change);
        }
    }

    /** The changes ticked before the person touches anything: all but those the copy changed too, and those that need one of them. */
    public initialTicks(): string[] {
        let ticks = this.changes.filter((change: HomeComparison.Change): boolean => !change.alsoMine).map(HomeComparison.idOf);
        for (const change of this.changes) {
            if (change.alsoMine) {
                ticks = this.untick(ticks, change.id);
            }
        }
        return ticks;
    }

    /** Returns <code>ticks</code> with <code>id</code> and everything it needs. */
    public tick(ticks: string[], id: string): string[] {
        const wanted = ticks.slice();
        const pending = [id];
        for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
            if (wanted.indexOf(next) < 0) {
                wanted.push(next);
            }
            for (const needed of this.changeOf(next).needs) {
                if (wanted.indexOf(needed) < 0) {
                    pending.push(needed);
                }
            }
        }
        return this.inOrder(wanted);
    }

    /** Returns <code>ticks</code> without <code>id</code> and everything that needs it. */
    public untick(ticks: string[], id: string): string[] {
        const dropped = [id];
        for (let i = 0; i < dropped.length; i++) {
            for (const change of this.changes) {
                if (change.needs.indexOf(dropped[i]) >= 0 && dropped.indexOf(change.id) < 0) {
                    dropped.push(change.id);
                }
            }
        }
        return ticks.filter((ticked: string): boolean => dropped.indexOf(ticked) < 0);
    }

    /** Returns the first ticked change that needs <code>id</code>, null when none does. */
    public neededBy(ticks: string[], id: string): HomeComparison.Change | null {
        for (const change of this.changes) {
            if (change.needs.indexOf(id) >= 0 && ticks.indexOf(change.id) >= 0) {
                return change;
            }
        }
        return null;
    }

    /** Returns the Home.xml of <code>mine</code> with the changes <code>ticks</code> names. */
    public merge(ticks: string[]): string {
        const taken = this.changes.filter((change: HomeComparison.Change): boolean => ticks.indexOf(change.id) >= 0);
        const isTaken = (id: string): boolean => ticks.indexOf(id) >= 0;
        const single = (name: "environment" | "compass"): HomeComparison.Element[] =>
            (isTaken(name) ? this.newer : this.mine).rest.filter((element: HomeComparison.Element): boolean => element.name === name);
        const children: HomeComparison.Element[] = [];
        // The exporter's order (which every home read here was written in): the properties, the environment, the print setup, the compass, the cameras in use, then the objects by kind
        for (const element of this.mine.rest) {
            if (element.name === "environment" || element.name === "compass") {
                for (const one of single(element.name)) {
                    children.push(one);
                }
            } else {
                children.push(element);
            }
        }
        for (const name of ["compass", "environment"] as ("environment" | "compass")[]) {
            if (this.mine.singles[name] == null) {
                children.unshift.apply(children, single(name));
            }
        }
        const objects: Record<HomeComparison.Kind, HomeComparison.Element[]> = {
            level: [], furniture: [], wall: [], room: [], polyline: [], dimensionLine: [], label: [], camera: []
        };
        for (const kind of HomeComparison.KINDS) {
            objects[kind] = this.mergedKind(kind, taken);
        }
        this.settleLevels(objects);
        HomeComparison.settleJoins(objects.wall);
        for (const kind of HomeComparison.KINDS) {
            for (const one of objects[kind]) {
                children.push(one);
            }
        }
        const levels = objects.level;
        const home = this.mine.root;
        const selected = HomeComparison.attribute(home, "selectedLevel");
        const attributes = levels.length === 0 || (selected != null && HomeComparison.withId(levels, selected) != null)
            ? home.attributes : HomeComparison.withAttribute(home.attributes, "selectedLevel", HomeComparison.idAttribute(HomeComparison.groundLevel(levels)));
        return HomeComparison.write({name: home.name, attributes, children, text: ""});
    }

    // ---- comparing

    private compareSingle(name: "environment" | "compass"): void {
        const base = this.base.singles[name];
        const newer = this.newer.singles[name];
        const mine = this.mine.singles[name];
        if (newer != null && !HomeComparison.same(newer, base) && !HomeComparison.same(newer, mine)) {
            this.changes.push({
                id: name, kind: name, change: "changed", name: null, length: null, level: null, alsoMine: !HomeComparison.same(mine, base), needs: [], losing: 0, bringsLevel: null, ids: []
            });
        }
    }

    private compareKind(kind: HomeComparison.Kind): void {
        for (const element of this.newer.tops[kind]) {
            const id = HomeComparison.idAttribute(element);
            const before = this.base.places[kind].get(id);
            const now = this.mine.places[kind].get(id);
            const unchanged = before !== undefined && before.top === before.element && HomeComparison.same(before.element, element);
            const had = now !== undefined && now.top === now.element && HomeComparison.same(now.element, element);
            if (!unchanged && !had) {
                this.add(kind, before === undefined ? "added" : "changed", element, before === undefined ? null : before.element);
            }
        }
        for (const element of this.base.tops[kind]) {
            const id = HomeComparison.idAttribute(element);
            // A piece the library put in a group is not deleted: the group is the change
            if (!this.newer.places[kind].has(id) && this.mine.places[kind].has(id)) {
                this.add(kind, "deleted", element, element);
            }
        }
    }

    private add(kind: HomeComparison.Kind, change: "added" | "changed" | "deleted", shown: HomeComparison.Element, before: HomeComparison.Element | null): void {
        const ids = change === "deleted" ? [] : HomeComparison.idsOf(shown);
        if (before != null) {
            for (const id of HomeComparison.idsOf(before)) {
                if (ids.indexOf(id) < 0) {
                    ids.push(id);
                }
            }
        }
        if (change !== "deleted") {
            this.theirs.set(kind + "/" + HomeComparison.idAttribute(shown), shown);
        }
        const levelId = HomeComparison.attribute(shown, "level");
        const level = levelId == null ? null : HomeComparison.withId((change === "deleted" ? this.base : this.newer).tops.level, levelId);
        this.changes.push({
            id: kind + "/" + HomeComparison.idAttribute(shown), kind, change, name: HomeComparison.nameOf(kind, shown), length: HomeComparison.lengthOf(kind, shown),
            level: level == null ? null : HomeComparison.attribute(level, "name"), alsoMine: ids.some((id: string): boolean => this.changedByMine(kind, id)),
            needs: [], losing: 0, bringsLevel: null, ids
        });
    }

    /** Whether <code>mine</code> added, changed, moved into or out of a group, or deleted the object. */
    private changedByMine(kind: HomeComparison.Kind, id: string): boolean {
        const before = this.base.places[kind].get(id);
        const now = this.mine.places[kind].get(id);
        if (before === undefined || now === undefined) {
            return before !== now;
        }
        return !HomeComparison.same(before.element, now.element) || HomeComparison.idAttribute(before.top) !== HomeComparison.idAttribute(now.top);
    }

    /** Fills what a change needs, and what taking it does beyond itself. */
    private relate(change: HomeComparison.Change): void {
        const kind = change.kind;
        if (kind === "environment" || kind === "compass") {
            return;
        }
        const need = (id: string): void => {
            if (id !== change.id && change.needs.indexOf(id) < 0) {
                change.needs.push(id);
            }
        };
        const needCarriers = (carried: HomeComparison.Kind, id: string): boolean => {
            const carriers = this.changes.filter((other: HomeComparison.Change): boolean => other.kind === carried && other.ids.indexOf(id) >= 0);
            for (const carrier of carriers) {
                need(carrier.id);
            }
            return carriers.length > 0;
        };
        // A piece the library moved into or out of a group: both ends of the move go together, or it would be twice in the result, or lost
        for (const id of change.ids) {
            needCarriers(kind, id);
        }
        const theirs = this.theirs.get(change.id);
        if (theirs === undefined) {
            if (kind === "level") {
                this.relateDeletedLevel(change, needCarriers);
            }
            return;
        }
        for (const element of HomeComparison.withGrouped(theirs)) {
            const levelId = HomeComparison.attribute(element, "level");
            if (levelId != null && !needCarriers("level", levelId) && !this.mine.places.level.has(levelId)) {
                const level = HomeComparison.withId(this.newer.tops.level, levelId);
                change.bringsLevel = level == null ? null : HomeComparison.attribute(level, "name");
            }
        }
        if (kind === "wall") {
            for (const end of ["wallAtStart", "wallAtEnd"]) {
                const joined = HomeComparison.attribute(theirs, end);
                if (joined != null) {
                    needCarriers("wall", joined);
                }
            }
        }
    }

    private relateDeletedLevel(change: HomeComparison.Change, needCarriers: (kind: HomeComparison.Kind, id: string) => boolean): void {
        for (const kind of HomeComparison.KINDS) {
            for (const element of this.mine.tops[kind]) {
                if (HomeComparison.attribute(element, "level") === change.ids[0]) {
                    let carried = false;
                    for (const id of HomeComparison.idsOf(element)) {
                        const found = needCarriers(kind, id);
                        carried = carried || (found && id === HomeComparison.idAttribute(element));
                    }
                    if (!carried) {
                        change.losing++;
                        change.alsoMine = true;
                    }
                }
            }
        }
    }

    // ---- merging

    /** The objects of one kind: <code>mine</code>'s, less what is taken or deleted, with the library's in their places. */
    private mergedKind(kind: HomeComparison.Kind, taken: HomeComparison.Change[]): HomeComparison.Element[] {
        const ofKind = taken.filter((change: HomeComparison.Change): boolean => change.kind === kind);
        const deletedLevels = taken.filter((change: HomeComparison.Change): boolean => change.kind === "level" && change.change === "deleted")
            .map((change: HomeComparison.Change): string => change.ids[0]);
        const replaced = new Map<string, HomeComparison.Element>();
        const gone: string[] = [];
        for (const change of ofKind) {
            for (const one of change.ids) {
                gone.push(one);
            }
            const theirs = this.theirs.get(change.id);
            if (theirs !== undefined) {
                replaced.set(change.ids[0], theirs);
            }
        }
        const result: HomeComparison.Element[] = [];
        const put: string[] = [];
        for (const element of this.mine.tops[kind]) {
            const id = HomeComparison.idAttribute(element);
            const taking = replaced.get(id);
            const level = HomeComparison.attribute(element, "level");
            if (taking !== undefined) {
                result.push(taking);
                put.push(id);
            } else if (gone.indexOf(id) < 0 && (level == null || deletedLevels.indexOf(level) < 0)) {
                const kept = HomeComparison.without(element, gone);
                if (kept != null) {
                    result.push(kept);
                }
            }
        }
        // The others go after the object that precedes them in the library, when the result has it: the order of the furniture is the order it is drawn in
        let after = -1;
        for (const element of this.newer.tops[kind]) {
            const id = HomeComparison.idAttribute(element);
            if (replaced.has(id) && put.indexOf(id) < 0) {
                after++;
                result.splice(after, 0, element);
            } else {
                const found = HomeComparison.withId(result, id);
                after = found == null ? after : result.indexOf(found);
            }
        }
        return result;
    }

    /** Gives every object a level the result has: one its level was deleted with brings it back, and one with no level, once there are levels, gets the library's or the ground's. */
    private settleLevels(objects: Record<HomeComparison.Kind, HomeComparison.Element[]>): void {
        const levels = objects.level;
        for (const kind of HomeComparison.KINDS) {
            for (const element of objects[kind]) {
                const levelId = HomeComparison.attribute(element, "level");
                const level = levelId == null || HomeComparison.withId(levels, levelId) != null ? null : HomeComparison.withId(this.newer.tops.level, levelId);
                if (level != null) {
                    levels.push(level);
                }
            }
        }
        if (levels.length === 0) {
            return;
        }
        const ground = HomeComparison.idAttribute(HomeComparison.groundLevel(levels));
        for (const kind of HomeComparison.KINDS) {
            if (kind !== "level" && kind !== "camera") {
                objects[kind] = objects[kind].map((element: HomeComparison.Element): HomeComparison.Element => {
                    const place = this.newer.places[kind].get(HomeComparison.idAttribute(element));
                    const theirs = place === undefined ? null : HomeComparison.attribute(place.element, "level");
                    return HomeComparison.onLevel(element, theirs != null && HomeComparison.withId(levels, theirs) != null ? theirs : ground);
                });
            }
        }
    }

    /** The element with the level <code>levelId</code> given to it, and to what it groups, where there is none. */
    private static onLevel(element: HomeComparison.Element, levelId: string): HomeComparison.Element {
        return {
            name: element.name,
            attributes: HomeComparison.attribute(element, "level") == null ? HomeComparison.withAttribute(element.attributes, "level", levelId) : element.attributes,
            children: element.children.map((child: HomeComparison.Element): HomeComparison.Element => HomeComparison.isFurniture(child) ? HomeComparison.onLevel(child, levelId) : child),
            text: element.text
        };
    }

    /** Drops the joins to a wall that is not there or does not join back, as deleting a wall in the plan does. */
    private static settleJoins(walls: HomeComparison.Element[]): void {
        const joins = (wall: HomeComparison.Element | null, id: string): boolean =>
            wall != null && (HomeComparison.attribute(wall, "wallAtStart") === id || HomeComparison.attribute(wall, "wallAtEnd") === id);
        const settled = walls.map((wall: HomeComparison.Element): HomeComparison.Element => ({
            name: wall.name, children: wall.children, text: wall.text,
            attributes: wall.attributes.filter((attribute: HomeComparison.Attribute): boolean => (attribute.name !== "wallAtStart" && attribute.name !== "wallAtEnd")
                || joins(HomeComparison.withId(walls, attribute.value), HomeComparison.idAttribute(wall)))
        }));
        walls.splice.apply(walls, [0, walls.length].concat(settled as never[]) as [number, number, ...HomeComparison.Element[]]);
    }

    // ---- the elements

    private changeOf(id: string): HomeComparison.Change {
        for (const change of this.changes) {
            if (change.id === id) {
                return change;
            }
        }
        throw new IllegalArgumentError("HomeComparison: no change " + id);
    }

    private inOrder(ids: string[]): string[] {
        return this.changes.map(HomeComparison.idOf).filter((id: string): boolean => ids.indexOf(id) >= 0);
    }

    private static idOf(change: HomeComparison.Change): string {
        return change.id;
    }

    private static contentOf(root: HomeComparison.Element): HomeComparison.Content {
        const tops: Record<HomeComparison.Kind, HomeComparison.Element[]> = {level: [], furniture: [], wall: [], room: [], polyline: [], dimensionLine: [], label: [], camera: []};
        const places: Record<HomeComparison.Kind, Map<string, HomeComparison.Place>> = {
            level: new Map(), furniture: new Map(), wall: new Map(), room: new Map(), polyline: new Map(), dimensionLine: new Map(), label: new Map(), camera: new Map()
        };
        const content: HomeComparison.Content = {root, rest: [], tops, places, singles: {environment: null, compass: null}};
        for (const child of root.children) {
            const kind = HomeComparison.kindOf(child);
            if (kind == null) {
                content.rest.push(child);
                if (child.name === "environment" || child.name === "compass") {
                    content.singles[child.name] = child;
                }
            } else {
                tops[kind].push(child);
                for (const element of HomeComparison.withGrouped(child)) {
                    places[kind].set(HomeComparison.idAttribute(element), {element, top: child});
                }
            }
        }
        return content;
    }

    private static kindOf(element: HomeComparison.Element): HomeComparison.Kind | null {
        if (HomeComparison.isFurniture(element)) {
            return "furniture";
        }
        if (HomeComparison.attribute(element, "attribute") === "storedCamera") {
            return "camera";
        }
        for (const kind of HomeComparison.KINDS) {
            if (kind !== "camera" && kind === element.name) {
                return kind;
            }
        }
        return null;
    }

    private static isFurniture(element: HomeComparison.Element): boolean {
        return HomeComparison.FURNITURE.indexOf(element.name) >= 0;
    }

    /** The element, and for a group every piece and group it holds. */
    private static withGrouped(element: HomeComparison.Element): HomeComparison.Element[] {
        const all = [element];
        for (let i = 0; i < all.length; i++) {
            for (const one of all[i].children.filter(HomeComparison.isFurniture)) {
                all.push(one);
            }
        }
        return all;
    }

    private static idsOf(element: HomeComparison.Element): string[] {
        return HomeComparison.withGrouped(element).map(HomeComparison.idAttribute);
    }

    /** The element without the grouped pieces of <code>ids</code>; null for a group left with none. */
    private static without(element: HomeComparison.Element, ids: string[]): HomeComparison.Element | null {
        const children: HomeComparison.Element[] = [];
        let pieces = 0;
        let left = 0;
        for (const child of element.children) {
            if (HomeComparison.isFurniture(child)) {
                pieces++;
                const kept = ids.indexOf(HomeComparison.idAttribute(child)) >= 0 ? null : HomeComparison.without(child, ids);
                if (kept != null) {
                    left++;
                    children.push(kept);
                }
            } else {
                children.push(child);
            }
        }
        return pieces > 0 && left === 0 ? null : {name: element.name, attributes: element.attributes, children, text: element.text};
    }

    private static attribute(element: HomeComparison.Element, name: string): string | null {
        for (const attribute of element.attributes) {
            if (attribute.name === name) {
                return attribute.value;
            }
        }
        return null;
    }

    private static idAttribute(element: HomeComparison.Element): string {
        const id = HomeComparison.attribute(element, "id");
        return id == null ? "" : id;
    }

    private static withAttribute(attributes: HomeComparison.Attribute[], name: string, value: string): HomeComparison.Attribute[] {
        return attributes.filter((attribute: HomeComparison.Attribute): boolean => attribute.name !== name).concat([{name, value}]);
    }

    private static withId(elements: HomeComparison.Element[], id: string): HomeComparison.Element | null {
        for (const element of elements) {
            if (HomeComparison.idAttribute(element) === id) {
                return element;
            }
        }
        return null;
    }

    private static numberOf(element: HomeComparison.Element, name: string): number {
        const value = HomeComparison.attribute(element, name);
        return value == null ? 0 : parseFloat(value);
    }

    /** The level nearest the ground, the first of the file for two as near. */
    private static groundLevel(levels: HomeComparison.Element[]): HomeComparison.Element {
        const height = (level: HomeComparison.Element): number => Math.abs(HomeComparison.numberOf(level, "elevation"));
        return levels.reduce((nearest: HomeComparison.Element, level: HomeComparison.Element): HomeComparison.Element => height(level) < height(nearest) ? level : nearest);
    }

    private static nameOf(kind: HomeComparison.Kind, element: HomeComparison.Element): string | null {
        if (kind !== "label") {
            return HomeComparison.attribute(element, "name");
        }
        const texts = element.children.filter((child: HomeComparison.Element): boolean => child.name === "text");
        return texts.length === 0 ? null : texts[0].text;
    }

    private static lengthOf(kind: HomeComparison.Kind, element: HomeComparison.Element): number | null {
        if (kind !== "wall" && kind !== "dimensionLine") {
            return null;
        }
        const x = HomeComparison.numberOf(element, "xEnd") - HomeComparison.numberOf(element, "xStart");
        const y = HomeComparison.numberOf(element, "yEnd") - HomeComparison.numberOf(element, "yStart");
        return Math.sqrt(x * x + y * y);
    }

    private static same(element: HomeComparison.Element | null, other: HomeComparison.Element | null): boolean {
        return element == null || other == null ? element === other : HomeComparison.write(element) === HomeComparison.write(other);
    }

    // ---- the text

    private static parse(xml: string): HomeComparison.Element {
        const reader = new HomeComparison.Reader();
        XmlReader.parse(xml, reader);
        return reader.root;
    }

    private static write(root: HomeComparison.Element): string {
        const out = new StringWriter();
        const writer = new XMLWriter(out);
        const writeElement = (element: HomeComparison.Element): void => {
            writer.writeStartElement(element.name);
            for (const attribute of element.attributes) {
                writer.writeAttribute(attribute.name, attribute.value);
            }
            element.children.forEach(writeElement);
            // The text between child elements is the exporter's indentation
            if (element.children.length === 0 && element.text.length > 0) {
                writer.writeText(element.text);
            }
            writer.writeEndElement();
        };
        writeElement(root);
        return out.toString();
    }
}

namespace HomeComparison {
    /** The kinds of the objects <code>Home.xml</code> gives an id. */
    export type Kind = "level" | "furniture" | "wall" | "room" | "polyline" | "dimensionLine" | "label" | "camera";

    /** A change of the library a person may take. */
    export interface Change {
        /** What names it here: the kind and the object's id, or <code>environment</code> or <code>compass</code>. */
        id: string;
        kind: Kind | "environment" | "compass";
        change: "added" | "changed" | "deleted";
        /** The object's name, or a label's text. */
        name: string | null;
        /** The length of a wall or of a dimension line, in centimeters: they have no name. */
        length: number | null;
        /** The name of the level it is on. */
        level: string | null;
        /** Whether the copy changed it too since <code>base</code>: taking it drops that change. */
        alsoMine: boolean;
        /** The changes that must be taken with it. */
        needs: string[];
        /** For a deleted level: how many objects of the copy alone go with it. */
        losing: number;
        /** The name of the level the copy deleted that taking it brings back. */
        bringsLevel: string | null;
        /** The ids of the object and of what it groups, before and after; its own first. */
        ids: string[];
    }

    export interface Attribute {
        name: string;
        value: string;
    }

    export interface Element {
        name: string;
        attributes: Attribute[];
        children: Element[];
        text: string;
    }

    /** Where an object is: itself, and the object of the home that holds it (itself, or its outermost group). */
    export interface Place {
        element: Element;
        top: Element;
    }

    /** A home sorted: its objects with an id by kind, and the rest of its children. */
    export interface Content {
        root: Element;
        rest: Element[];
        tops: Record<Kind, Element[]>;
        places: Record<Kind, Map<string, Place>>;
        singles: Record<"environment" | "compass", Element | null>;
    }

    /** Reads a document as a tree. */
    export class Reader extends DefaultHandler {
        public root: Element = {name: "", attributes: [], children: [], text: ""};
        private readonly open: Element[] = [];

        public startElement(uri: string, localName: string, qName: string, attributes: Attributes): void {
            const element: Element = {name: qName, attributes: [], children: [], text: ""};
            for (let i = 0; i < attributes.getLength(); i++) {
                element.attributes.push({name: attributes.getQName(i), value: attributes.getValue(i)});
            }
            if (this.open.length === 0) {
                this.root = element;
            } else {
                this.open[this.open.length - 1].children.push(element);
            }
            this.open.push(element);
        }

        public endElement(uri: string, localName: string, qName: string): void {
            this.open.pop();
        }

        public characters(ch: string, start: number, length: number): void {
            this.open[this.open.length - 1].text += ch.substring(start, start + length);
        }
    }
}
