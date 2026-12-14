/*
 * Converted from Sweet Home 3D JS 7.5.2's core.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * core.js
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Copyright (c) 1997, 2013, Oracle and/or its affiliates. All rights reserved.
 * DO NOT ALTER OR REMOVE COPYRIGHT NOTICES OR THIS FILE HEADER.
 *
 * This code is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 2 only, as
 * published by the Free Software Foundation.  Oracle designates this
 * particular file as subject to the "Classpath" exception as provided
 * by Oracle in the LICENSE file that accompanied OpenJDK 8 source code.
 *
 * This code is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE.  See the GNU General Public License
 * version 2 for more details (a copy is included in the LICENSE file that
 * accompanied this code).
 *
 * You should have received a copy of the GNU General Public License version
 * 2 along with this work; if not, write to the Free Software Foundation,
 * Inc., 51 Franklin St, Fifth Floor, Boston, MA 02110-1301 USA.
 */
/**
 * The keys of a <code>java.util.HashMap&lt;String, ?&gt;</code> (OpenJDK 21), as far as they tell the order of its iterator: the table of bins and the trees of
 * <code>HashMap</code> and <code>HashMap.TreeNode</code> without the values. A null key is a key (hash 0); the table is made by the first put (16 buckets, or the size
 * the copy constructor gives it); a put of a new key goes at the end of its bin, or, in a tree bin, right after its parent in the chain
 * (<code>putTreeVal</code>); a bin that already holds 8 keys doubles a table of fewer than 64 buckets and is turned into a red-black tree (the root first in the bin)
 * in a bigger one (<code>treeifyBin</code>, <code>treeify</code>, <code>moveRootToFront</code>); the table doubles when the keys outnumber three quarters of it
 * (<code>resize</code>, which splits a tree bin and turns the halves of 6 keys or fewer back into lists); a remove (<code>removeTreeNode</code>) never shrinks the
 * table and turns a tree too small back into a list. The tree orders its keys by hash, then by <code>String.compareTo</code>, then (a null key against another) as
 * <code>tieBreakOrder</code> does. The iterator walks the bins and the chain of each (<code>next</code>).
 * <code>modCount</code> counts the structural changes (a new key, a remove), as HashMap does, so that the key set of <code>keySet()</code> is fail-fast.
 * The values stay in a Map of the caller.
 * Adapted from java.util.HashMap and java.util.HashMap.TreeNode (OpenJDK 21)
 */
class HashMapKeys implements HashMapKeySet.Source {
    private table: (HashMapKeys.Entry | null)[] = [];
    private count = 0;
    private initialCapacity = 16;
    /** The number of structural changes (a new key, a remove): the key set's iterator is fail-fast on it. */
    public modCount = 0;

    /**
     * Creates a map with no key, or the keys of a copy of a map (<code>new HashMap(map)</code>) whose keys, in iteration order, are <code>copiedKeys</code>: they
     * size the table.
     */
    public constructor(copiedKeys?: (string | null)[]) {
        if (copiedKeys !== undefined && copiedKeys.length > 0) {
            // HashMap.putMapEntries (OpenJDK 19 and later): the table of a copy is the power of two from ceil(size / 0.75) (tableSizeFor), then the keys are put one by one
            const wanted = Math.ceil(copiedKeys.length / 0.75);
            let capacity = 1;
            while (capacity < wanted) {
                capacity *= 2;
            }
            this.initialCapacity = capacity;
            for (let i = 0; i < copiedKeys.length; i++) {
                this.put(copiedKeys[i]);
            }
            this.modCount = 0;
        }
    }

    /** Returns HashMap.hash of <code>key</code>: the String hash code spread (0 for null), as a signed int. */
    private static hash(key: string | null): number {
        const hash = key == null ? 0 : Strings.hashCode(key);
        return (hash ^ (hash >>> 16)) | 0;
    }

    /** Returns a node of a bin: a list node, or a tree node (<code>tree</code>) with its links. */
    private static node(key: string | null, hash: number, next: HashMapKeys.Entry | null, tree: boolean): HashMapKeys.Entry {
        return { key: key, hash: hash, next: next, tree: tree, prev: null, left: null, right: null, parent: null, red: false };
    }

    /**
     * Returns <code>compareComparables</code> of a key against another, or 0 when the tree must break the tie: <code>String.compareTo</code> of two strings,
     * and 0 when one is null (<code>comparableClassFor</code> is null for a null key, and <code>compareComparables</code> is 0 for a null other).
     */
    private static compare(key: string | null, other: string | null): number {
        if (key == null || other == null || key === other) {
            return 0;
        }
        return key < other ? -1 : 1;
    }

    /**
     * Returns the side of <code>other</code> at which a tree puts <code>key</code> (negative: left, else right): by hash, by compareTo, then
     * <code>tieBreakOrder</code>, which for two distinct keys is reached only with a null one (<code>Objects.identityHashCode(null)</code> is 0) and puts null first.
     */
    private static direction(key: string | null, hash: number, other: HashMapKeys.Entry): number {
        if (other.hash !== hash) {
            return other.hash > hash ? -1 : 1;
        }
        return HashMapKeys.compare(key, other.key) || (key == null ? -1 : 1);
    }

    /** HashMap.TreeNode.rotateLeft */
    private static rotateLeft(root: HashMapKeys.Entry, p: HashMapKeys.Entry): HashMapKeys.Entry {
        const r = p.right;
        if (r != null) {
            const rl = r.left;
            p.right = rl;
            if (rl != null) {
                rl.parent = p;
            }
            const pp = p.parent;
            r.parent = pp;
            if (pp == null) {
                root = r;
                r.red = false;
            } else if (pp.left === p) {
                pp.left = r;
            } else {
                pp.right = r;
            }
            r.left = p;
            p.parent = r;
        }
        return root;
    }

    /** HashMap.TreeNode.rotateRight */
    private static rotateRight(root: HashMapKeys.Entry, p: HashMapKeys.Entry): HashMapKeys.Entry {
        const l = p.left;
        if (l != null) {
            const lr = l.right;
            p.left = lr;
            if (lr != null) {
                lr.parent = p;
            }
            const pp = p.parent;
            l.parent = pp;
            if (pp == null) {
                root = l;
                l.red = false;
            } else if (pp.right === p) {
                pp.right = l;
            } else {
                pp.left = l;
            }
            l.right = p;
            p.parent = l;
        }
        return root;
    }

    /**
     * HashMap.TreeNode.balanceInsertion. Once a rotation has lifted the parent's child (<code>x</code>, the old parent) above the old parent, the new parent and
     * grandparent of <code>x</code> exist: Java's null tests of them are never false.
     */
    private static balanceInsertion(root: HashMapKeys.Entry, x: HashMapKeys.Entry): HashMapKeys.Entry {
        x.red = true;
        for (;;) {
            let xp = x.parent;
            if (xp == null) {
                x.red = false;
                return x;
            }
            let xpp = xp.parent;
            if (!xp.red || xpp == null) {
                return root;
            }
            const xppl = xpp.left;
            if (xp === xppl) {
                const xppr = xpp.right;
                if (xppr != null && xppr.red) {
                    xppr.red = false;
                    xp.red = false;
                    xpp.red = true;
                    x = xpp;
                } else {
                    if (x === xp.right) {
                        x = xp;
                        root = HashMapKeys.rotateLeft(root, x);
                        xp = x.parent!;
                        xpp = xp.parent!;
                    }
                    xp.red = false;
                    xpp.red = true;
                    root = HashMapKeys.rotateRight(root, xpp);
                }
            } else {
                if (xppl != null && xppl.red) {
                    xppl.red = false;
                    xp.red = false;
                    xpp.red = true;
                    x = xpp;
                } else {
                    if (x === xp.left) {
                        x = xp;
                        root = HashMapKeys.rotateRight(root, x);
                        xp = x.parent!;
                        xpp = xp.parent!;
                    }
                    xp.red = false;
                    xpp.red = true;
                    root = HashMapKeys.rotateLeft(root, xpp);
                }
            }
        }
    }

    /**
     * HashMap.TreeNode.balanceDeletion. A node that is not the root has a parent; <code>x</code> is a black node of a red-black tree that is not the root, so its sibling
     * exists, and it stays the child of its parent through the rotations of the loop: Java's null tests of them are never false.
     */
    private static balanceDeletion(root: HashMapKeys.Entry, x: HashMapKeys.Entry): HashMapKeys.Entry {
        for (;;) {
            if (x === root) {
                return root;
            }
            const xp = x.parent!;
            if (x.red) {
                x.red = false;
                return root;
            }
            if (xp.left === x) {
                let xpr = xp.right!;
                if (xpr.red) {
                    xpr.red = false;
                    xp.red = true;
                    root = HashMapKeys.rotateLeft(root, xp);
                    xpr = xp.right!;
                }
                const sl = xpr.left;
                let sr = xpr.right;
                if ((sr == null || !sr.red) && (sl == null || !sl.red)) {
                    xpr.red = true;
                    x = xp;
                } else {
                    if (sr == null || !sr.red) {
                        sl!.red = false;
                        xpr.red = true;
                        root = HashMapKeys.rotateRight(root, xpr);
                        xpr = xp.right!;
                    }
                    xpr.red = xp.red;
                    sr = xpr.right;
                    if (sr != null) {
                        sr.red = false;
                    }
                    xp.red = false;
                    root = HashMapKeys.rotateLeft(root, xp);
                    x = root;
                }
            } else {
                let xpl = xp.left!;
                if (xpl.red) {
                    xpl.red = false;
                    xp.red = true;
                    root = HashMapKeys.rotateRight(root, xp);
                    xpl = xp.left!;
                }
                let sl = xpl.left;
                const sr = xpl.right;
                if ((sl == null || !sl.red) && (sr == null || !sr.red)) {
                    xpl.red = true;
                    x = xp;
                } else {
                    if (sl == null || !sl.red) {
                        sr!.red = false;
                        xpl.red = true;
                        root = HashMapKeys.rotateLeft(root, xpl);
                        xpl = xp.left!;
                    }
                    xpl.red = xp.red;
                    sl = xpl.left;
                    if (sl != null) {
                        sl.red = false;
                    }
                    xp.red = false;
                    root = HashMapKeys.rotateRight(root, xp);
                    x = root;
                }
            }
        }
    }

    /** HashMap.TreeNode.moveRootToFront: the root of the tree becomes the first node of its bin, in the chain. */
    private moveRootToFront(root: HashMapKeys.Entry): void {
        const index = (this.table.length - 1) & root.hash;
        const first = this.table[index]!;
        if (root !== first) {
            this.table[index] = root;
            const rp = root.prev;
            const rn = root.next;
            if (rn != null) {
                rn.prev = rp;
            }
            if (rp != null) {
                rp.next = rn;
            }
            first.prev = root;
            root.next = first;
            root.prev = null;
        }
    }

    /** HashMap.TreeNode.treeify: builds the tree of the chain that starts at <code>first</code> (inserting its nodes in the chain's order) and moves its root first. */
    private treeify(first: HashMapKeys.Entry): void {
        let root: HashMapKeys.Entry | null = null;
        let next: HashMapKeys.Entry | null;
        for (let x: HashMapKeys.Entry | null = first; x != null; x = next) {
            next = x.next;
            x.left = x.right = null;
            if (root == null) {
                x.parent = null;
                x.red = false;
                root = x;
            } else {
                let p: HashMapKeys.Entry | null = root;
                for (;;) {
                    const dir = HashMapKeys.direction(x.key, x.hash, p);
                    const xp = p;
                    p = dir <= 0 ? p.left : p.right;
                    if (p == null) {
                        x.parent = xp;
                        if (dir <= 0) {
                            xp.left = x;
                        } else {
                            xp.right = x;
                        }
                        root = HashMapKeys.balanceInsertion(root, x);
                        break;
                    }
                }
            }
        }
        this.moveRootToFront(root!);
    }

    /** HashMap.TreeNode.untreeify: the chain of list nodes in the order of the chain of tree nodes that starts at <code>first</code>. */
    private static untreeify(first: HashMapKeys.Entry): HashMapKeys.Entry | null {
        let head: HashMapKeys.Entry | null = null;
        let tail: HashMapKeys.Entry | null = null;
        for (let q: HashMapKeys.Entry | null = first; q != null; q = q.next) {
            const p = HashMapKeys.node(q.key, q.hash, null, false);
            if (tail == null) {
                head = p;
            } else {
                tail.next = p;
            }
            tail = p;
        }
        return head;
    }

    /** HashMap.resize: the table doubles (or is made, the first time), each bin split in two in order, a tree bin through <code>TreeNode.split</code>. */
    private resize(): void {
        const oldTable = this.table;
        const oldCapacity = oldTable.length;
        const capacity = oldCapacity === 0 ? this.initialCapacity : oldCapacity * 2;
        const table: (HashMapKeys.Entry | null)[] = [];
        for (let i = 0; i < capacity; i++) {
            table.push(null);
        }
        this.table = table;
        for (let j = 0; j < oldCapacity; j++) {
            const first = oldTable[j];
            if (first == null) {
                continue;
            }
            let loHead: HashMapKeys.Entry | null = null;
            let loTail: HashMapKeys.Entry | null = null;
            let hiHead: HashMapKeys.Entry | null = null;
            let hiTail: HashMapKeys.Entry | null = null;
            let loCount = 0;
            let hiCount = 0;
            let next: HashMapKeys.Entry | null;
            for (let e: HashMapKeys.Entry | null = first; e != null; e = next) {
                next = e.next;
                if (first.tree) {
                    e.next = null;
                }
                if ((e.hash & oldCapacity) === 0) {
                    if (first.tree) {
                        e.prev = loTail;
                    }
                    if (loTail == null) {
                        loHead = e;
                    } else {
                        loTail.next = e;
                    }
                    loTail = e;
                    loCount++;
                } else {
                    if (first.tree) {
                        e.prev = hiTail;
                    }
                    if (hiTail == null) {
                        hiHead = e;
                    } else {
                        hiTail.next = e;
                    }
                    hiTail = e;
                    hiCount++;
                }
            }
            if (loTail != null && !first.tree) {
                loTail.next = null;
            }
            if (hiTail != null && !first.tree) {
                hiTail.next = null;
            }
            if (!first.tree) {
                table[j] = loHead;
                table[j + oldCapacity] = hiHead;
            } else {
                // TreeNode.split: a half of 6 nodes or fewer is a list again, a bigger one stays the tree it was when the other half is empty, else it is built again
                if (loHead != null) {
                    if (loCount <= 6) {
                        table[j] = HashMapKeys.untreeify(loHead);
                    } else {
                        table[j] = loHead;
                        if (hiHead != null) {
                            this.treeify(loHead);
                        }
                    }
                }
                if (hiHead != null) {
                    if (hiCount <= 6) {
                        table[j + oldCapacity] = HashMapKeys.untreeify(hiHead);
                    } else {
                        table[j + oldCapacity] = hiHead;
                        if (loHead != null) {
                            this.treeify(hiHead);
                        }
                    }
                }
            }
        }
    }

    /** Returns the node of <code>key</code>, or null. */
    private find(key: string | null): HashMapKeys.Entry | null {
        if (this.table.length === 0) {
            return null;
        }
        for (let e = this.table[(this.table.length - 1) & HashMapKeys.hash(key)]; e != null; e = e.next) {
            if (e.key === key) {
                return e;
            }
        }
        return null;
    }

    /** Returns <code>true</code> if the map holds <code>key</code>. */
    public has(key: string | null): boolean {
        return this.find(key) != null;
    }

    /** Returns the number of keys. */
    public size(): number {
        return this.count;
    }

    /**
     * Puts <code>key</code> (HashMap.putVal): nothing for a key that is already there, else a new node goes at the end of its bin, or after its parent in a tree
     * (<code>putTreeVal</code>); a bin that held 8 nodes is treeified (<code>treeifyBin</code>: the table doubles instead when it has fewer than 64 buckets), and the table
     * doubles when the keys outnumber three quarters of it. Returns <code>true</code> if the key is new.
     */
    public put(key: string | null): boolean {
        if (this.has(key)) {
            return false;
        }
        if (this.table.length === 0) {
            this.resize();
        }
        const hash = HashMapKeys.hash(key);
        const index = (this.table.length - 1) & hash;
        const first = this.table[index];
        if (first == null) {
            this.table[index] = HashMapKeys.node(key, hash, null, false);
        } else if (first.tree) {
            // the first node of a tree bin is its root (moveRootToFront)
            const root = first;
            let p: HashMapKeys.Entry | null = root;
            for (;;) {
                const dir = HashMapKeys.direction(key, hash, p);
                const xp = p;
                p = dir <= 0 ? p.left : p.right;
                if (p == null) {
                    const xpn = xp.next;
                    const x = HashMapKeys.node(key, hash, xpn, true);
                    if (dir <= 0) {
                        xp.left = x;
                    } else {
                        xp.right = x;
                    }
                    xp.next = x;
                    x.parent = x.prev = xp;
                    if (xpn != null) {
                        xpn.prev = x;
                    }
                    this.moveRootToFront(HashMapKeys.balanceInsertion(root, x));
                    break;
                }
            }
        } else {
            let binCount = 0;
            let last = first;
            while (last.next != null) {
                last = last.next;
                binCount++;
            }
            last.next = HashMapKeys.node(key, hash, null, false);
            if (binCount >= 7) {
                this.treeifyBin(index);
            }
        }
        this.modCount++;
        this.count++;
        if (this.count > Math.floor(this.table.length * 0.75)) {
            this.resize();
        }
        return true;
    }

    /**
     * Puts the <code>keys</code> of another map, in its iteration order (HashMap.putAll, putMapEntries of a map that has its table): the table first doubles, one
     * resize at a time, while the other map has more entries than the threshold (three quarters of the table), then the keys are put one by one.
     */
    public putAll(keys: readonly (string | null)[]): void {
        while (keys.length > Math.floor(this.table.length * 0.75)) {
            this.resize();
        }
        for (let i = 0; i < keys.length; i++) {
            this.put(keys[i]);
        }
    }

    /** HashMap.treeifyBin: a table of fewer than 64 buckets doubles, else the bin becomes a tree. */
    private treeifyBin(index: number): void {
        if (this.table.length < 64) {
            this.resize();
        } else {
            let head: HashMapKeys.Entry | null = null;
            let tail: HashMapKeys.Entry | null = null;
            for (let e = this.table[index]; e != null; e = e.next) {
                const p = HashMapKeys.node(e.key, e.hash, null, true);
                if (tail == null) {
                    head = p;
                } else {
                    p.prev = tail;
                    tail.next = p;
                }
                tail = p;
            }
            this.table[index] = head;
            this.treeify(head!);
        }
    }

    /** Removes <code>key</code> (HashMap.removeNode); the table keeps its size, and a tree bin goes through <code>removeTreeNode</code>. Returns <code>true</code> if the key was there. */
    public remove(key: string | null): boolean {
        const node = this.find(key);
        if (node == null) {
            return false;
        }
        const index = (this.table.length - 1) & node.hash;
        if (node.tree) {
            this.removeTreeNode(node, index);
        } else if (this.table[index] === node) {
            this.table[index] = node.next;
        } else {
            let p = this.table[index]!;
            while (p.next !== node) {
                p = p.next!;
            }
            p.next = node.next;
        }
        this.modCount++;
        this.count--;
        return true;
    }

    /** HashMap.TreeNode.removeTreeNode (movable): the node leaves the chain and the tree; a tree that is too small becomes a list. */
    private removeTreeNode(node: HashMapKeys.Entry, index: number): void {
        const table = this.table;
        // a tree bin holds at least 3 nodes when one leaves: the bin never ends up empty
        let first = table[index]!;
        const succ = node.next;
        const pred = node.prev;
        if (pred == null) {
            first = succ!;
            table[index] = first;
        } else {
            pred.next = succ;
        }
        if (succ != null) {
            succ.prev = pred;
        }
        let root = first;
        while (root.parent != null) {
            root = root.parent;
        }
        const rl = root.left;
        if (root.right == null || rl == null || rl.left == null) {
            table[index] = HashMapKeys.untreeify(first);
            return;
        }
        const p = node;
        const pl = node.left;
        const pr = node.right;
        let replacement: HashMapKeys.Entry;
        if (pl != null && pr != null) {
            let s = pr;
            let sl = s.left;
            while (sl != null) {
                s = sl;
                sl = s.left;
            }
            const c = s.red;
            s.red = p.red;
            p.red = c;
            const sr = s.right;
            const pp = p.parent;
            if (s === pr) {
                p.parent = s;
                s.right = p;
            } else {
                // s is not the right child: it is inside the subtree of pr, and the leftmost node of it is the left child of its parent
                const sp = s.parent!;
                p.parent = sp;
                sp.left = p;
                s.right = pr;
                pr.parent = s;
            }
            p.left = null;
            p.right = sr;
            if (sr != null) {
                sr.parent = p;
            }
            s.left = pl;
            pl.parent = s;
            s.parent = pp;
            if (pp == null) {
                root = s;
            } else if (p === pp.left) {
                pp.left = s;
            } else {
                pp.right = s;
            }
            replacement = sr != null ? sr : p;
        } else if (pl != null) {
            replacement = pl;
        } else if (pr != null) {
            replacement = pr;
        } else {
            replacement = p;
        }
        if (replacement !== p) {
            // p has a parent: a root has two children (a smaller tree is a list again) and was moved down above
            const parent = p.parent!;
            replacement.parent = parent;
            if (p === parent.left) {
                parent.left = replacement;
            } else {
                parent.right = replacement;
            }
            p.left = p.right = p.parent = null;
        }
        const r = p.red ? root : HashMapKeys.balanceDeletion(root, replacement);
        if (replacement === p) {
            const detached = p.parent;
            p.parent = null;
            if (detached != null) {
                if (p === detached.left) {
                    detached.left = null;
                } else if (p === detached.right) {
                    detached.right = null;
                }
            }
        }
        this.moveRootToFront(r);
    }

    /** Returns the keys in the order the iterator of the map lists them: the bins in order, the chain (<code>next</code>) of each. */
    public order(): (string | null)[] {
        const keys: (string | null)[] = [];
        for (let i = 0; i < this.table.length; i++) {
            for (let e = this.table[i]; e != null; e = e.next) {
                keys.push(e.key);
            }
        }
        return keys;
    }

    /** Returns the keys put one by one in a new HashMap, in the order its iterator lists them. */
    public static orderOf(keys: (string | null)[]): (string | null)[] {
        const map = new HashMapKeys();
        for (let i = 0; i < keys.length; i++) {
            map.put(keys[i]);
        }
        return map.order();
    }

    /** Returns <code>map.keySet()</code>: a live {@link HashMapKeySet} of this map, in the order of its iterator. */
    public keySet(): HashMapKeySet {
        return new HashMapKeySet(this);
    }
}

namespace HashMapKeys {
    /** A node of a bin: a list node, or a tree node (<code>tree</code>) with its links. */
    export interface Entry {
        key: string | null;
        hash: number;
        next: Entry | null;
        tree: boolean;
        prev: Entry | null;
        left: Entry | null;
        right: Entry | null;
        parent: Entry | null;
        red: boolean;
    }
}
