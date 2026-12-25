/*
 * Written for sweethome3djs-ts (docs/FORK.md, "The libraries wave"): the attributes of a start tag, replacing the
 * AttributesImpl of jsXmlSaxParser (Apache License 2.0).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */
/**
 * The attributes of a start tag, in document order (Java's <code>org.xml.sax.Attributes</code>, namespace-unaware: a name is
 * its qualified name). Values are complete: references are expanded and whitespace is normalised.
 */
class Attributes {
    private readonly qNames: string[] = [];
    private readonly values: string[] = [];
    private readonly indexes: Map<string, number> = new Map();

    /** Returns how many attributes the tag has. */
    public getLength(): number {
        return this.qNames.length;
    }

    /** Returns the qualified name of the attribute at <code>index</code>, which must be below <code>getLength()</code>. */
    public getQName(index: number): string {
        return this.at(this.qNames, index);
    }

    /** Returns the value of the attribute at <code>index</code> (below <code>getLength()</code>), or the one named <code>qName</code>, null when the tag has none. */
    public getValue(index: number): string;
    public getValue(qName: string): string | null;
    public getValue(indexOrName: number | string): string | null {
        if (typeof indexOrName === "number") {
            return this.at(this.values, indexOrName);
        }
        const index = this.indexes.get(indexOrName);
        return index === undefined ? null : this.values[index];
    }

    /** Returns whether an attribute named <code>qName</code> was already added. */
    public has(qName: string): boolean {
        return this.indexes.has(qName);
    }

    /** Adds an attribute; the reader checks first that the name is new. */
    public add(qName: string, value: string): void {
        this.indexes.set(qName, this.qNames.length);
        this.qNames.push(qName);
        this.values.push(value);
    }

    private at(list: string[], index: number): string {
        if (!(index >= 0 && index < list.length && index === Math.floor(index))) {
            throw new RangeError("Attribute index " + index + " out of range 0.." + (list.length - 1));
        }
        return list[index];
    }
}
