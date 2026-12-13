/*
 * Copyright (c) 1998, 2025, Oracle and/or its affiliates. All rights reserved.
 * DO NOT ALTER OR REMOVE COPYRIGHT NOTICES OR THIS FILE HEADER.
 *
 * This code is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 2 only, as
 * published by the Free Software Foundation.  Oracle designates this
 * particular file as subject to the "Classpath" exception as provided
 * by Oracle in the LICENSE file that accompanied this code.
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
 *
 * Please contact Oracle, 500 Oracle Parkway, Redwood Shores, CA 94065 USA
 * or visit www.oracle.com if you need additional information or have any
 * questions.
 */
// sun.awt.geom.AreaOp: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The boolean operations of <code>Area</code> (add, subtract, intersect, exclusive or) and the two winding rules that turn a path into an
 * area. An operation sweeps the curves of its two operands from top to bottom, classifies each edge as entering the result, leaving it or
 * neither, and links the parts of curves that bound the result into chains, which become the result's curves.
 */
namespace sun.awt.geom {
    export abstract class AreaOp {
        public static readonly __class: string = "sun.awt.geom.AreaOp";

        public static readonly CTAG_LEFT: number = 0;

        public static readonly CTAG_RIGHT: number = 1;

        public static readonly ETAG_IGNORE: number = 0;

        public static readonly ETAG_ENTER: number = 1;

        public static readonly ETAG_EXIT: number = -1;

        public static readonly RSTAG_INSIDE: number = 1;

        public static readonly RSTAG_OUTSIDE: number = -1;

        /** The number of links after which the curves built so far are consumed, to keep the memory of a big operation small. */
        public static readonly MAX_LINK_COUNT: number = 1024;

        /** Starts a new band: the state is outside. */
        public abstract newRow(): void;

        /** Classifies an edge of the band, going from left to right, and returns its tag: <code>ETAG_ENTER</code>, <code>ETAG_EXIT</code> or <code>ETAG_IGNORE</code>. */
        public abstract classify(e: Edge): number;

        /** Returns <code>RSTAG_INSIDE</code> or <code>RSTAG_OUTSIDE</code>: where the sweep is, after the edges classified so far in the band. */
        public abstract getState(): number;

        /** Returns the curves of the result of the operation on the two lists of curves. */
        public calculate(left: Curve[], right: Curve[]): Curve[] {
            const edges: Edge[] = [];
            AreaOp.addEdges(edges, left, AreaOp.CTAG_LEFT);
            AreaOp.addEdges(edges, right, AreaOp.CTAG_RIGHT);
            return this.pruneEdges(edges);
        }

        private static addEdges(edges: Edge[], curves: Curve[], curvetag: number): void {
            for (const c of curves) {
                if (c.getOrder() > 0) {
                    edges.push(new Edge(c, curvetag));
                }
            }
        }

        private static YXTopComparator(o1: Edge, o2: Edge): number {
            const c1 = o1.getCurve();
            const c2 = o2.getCurve();
            let v1: number;
            let v2: number;
            if ((v1 = c1.getYTop()) === (v2 = c2.getYTop())) {
                if ((v1 = c1.getXTop()) === (v2 = c2.getXTop())) {
                    return 0;
                }
            }
            if (v1 < v2) {
                return -1;
            }
            return 1;
        }

        private consumeSubCurves(subcurves: CurveLink[], chains: ChainEnd[], curve: Curve[]): void {
            AreaOp.finalizeSubCurves(subcurves, chains);
            for (let link of subcurves) {
                curve.push(link.getMoveto());
                let nextlink: CurveLink | null = link;
                while ((nextlink = nextlink.getNext()) != null) {
                    if (!link.absorb(nextlink)) {
                        curve.push(link.getSubCurve());
                        link = nextlink;
                    }
                }
                curve.push(link.getSubCurve());
            }
        }

        private pruneEdges(edges: Edge[]): Curve[] {
            const numedges = edges.length;
            if (numedges < 2) {
                // empty vector is expected with less than 2 edges
                return [];
            }
            const edgelist = edges.slice();
            edgelist.sort(AreaOp.YXTopComparator);
            let e: Edge;
            let left = 0;
            let right = 0;
            let cur = 0;
            let next = 0;
            const yrange = [0, 0];
            const subcurves: CurveLink[] = [];
            const chains: ChainEnd[] = [];
            const links: CurveLink[] = [];
            const ret: Curve[] = [];
            let linkCount = 0;
            // Active edges are between left (inclusive) and right (exclusive)
            while (left < numedges) {
                let y = yrange[0];
                // Prune active edges that fall off the top of the active y range
                for (cur = next = right - 1; cur >= left; cur--) {
                    e = edgelist[cur];
                    if (e.getCurve().getYBot() > y) {
                        if (next > cur) {
                            edgelist[next] = e;
                        }
                        next--;
                    }
                }
                left = next + 1;
                // Grab a new "top of Y range" if the active edges are empty
                if (left >= right) {
                    if (right >= numedges) {
                        break;
                    }
                    y = edgelist[right].getCurve().getYTop();
                    if (y > yrange[0]) {
                        AreaOp.finalizeSubCurves(subcurves, chains);
                    }
                    yrange[0] = y;
                }
                // Incorporate new active edges that enter the active y range
                while (right < numedges) {
                    e = edgelist[right];
                    if (e.getCurve().getYTop() > y) {
                        break;
                    }
                    right++;
                }
                // Sort the current active edges by their X values and
                // determine the maximum valid Y range where the X ordering
                // is correct
                yrange[1] = edgelist[left].getCurve().getYBot();
                if (right < numedges) {
                    y = edgelist[right].getCurve().getYTop();
                    if (yrange[1] > y) {
                        yrange[1] = y;
                    }
                }
                // Note: We could start at left+1, but we need to make
                // sure that edgelist[left] has its equivalence set to 0.
                let nexteq = 1;
                for (cur = left; cur < right; cur++) {
                    e = edgelist[cur];
                    e.setEquivalence(0);
                    for (next = cur; next > left; next--) {
                        const prevedge = edgelist[next - 1];
                        const ordering = e.compareTo(prevedge, yrange);
                        if (yrange[1] <= yrange[0]) {
                            throw new java.lang.InternalError("backstepping to " + yrange[1] + " from " + yrange[0]);
                        }
                        if (ordering >= 0) {
                            if (ordering === 0) {
                                // If the curves are equal, mark them to be
                                // deleted later if they cancel each other
                                // out so that we avoid having extraneous
                                // curve segments.
                                let eq = prevedge.getEquivalence();
                                if (eq === 0) {
                                    eq = nexteq++;
                                    prevedge.setEquivalence(eq);
                                }
                                e.setEquivalence(eq);
                            }
                            break;
                        }
                        edgelist[next] = prevedge;
                    }
                    edgelist[next] = e;
                }
                // Now prune the active edge list.
                // For each edge in the list, determine its classification
                // (entering shape, exiting shape, ignore - no change) and
                // record the current Y range and its classification in the
                // Edge object for use later in constructing the new outline.
                this.newRow();
                const ystart = yrange[0];
                const yend = yrange[1];
                for (cur = left; cur < right; cur++) {
                    e = edgelist[cur];
                    let etag: number;
                    const eq = e.getEquivalence();
                    if (eq !== 0) {
                        // Find one of the segments in the "equal" range
                        // with the right transition state and prefer an
                        // edge that was either active up until ystart
                        // or the edge that extends the furthest downward
                        // (i.e. has the most potential for continuation)
                        const origstate = this.getState();
                        etag = origstate === AreaOp.RSTAG_INSIDE ? AreaOp.ETAG_EXIT : AreaOp.ETAG_ENTER;
                        let activematch: Edge | null = null;
                        let longestmatch = e;
                        let furthesty = yend;
                        do {
                            // Note: classify() must be called
                            // on every edge we consume here.
                            this.classify(e);
                            if (activematch == null && e.isActiveFor(ystart, etag)) {
                                activematch = e;
                            }
                            y = e.getCurve().getYBot();
                            if (y > furthesty) {
                                longestmatch = e;
                                furthesty = y;
                            }
                        } while (++cur < right && (e = edgelist[cur]).getEquivalence() === eq);
                        --cur;
                        if (this.getState() === origstate) {
                            etag = AreaOp.ETAG_IGNORE;
                        } else {
                            e = activematch != null ? activematch : longestmatch;
                        }
                    } else {
                        etag = this.classify(e);
                    }
                    if (etag !== AreaOp.ETAG_IGNORE) {
                        e.record(yend, etag);
                        links.push(new CurveLink(e.getCurve(), ystart, yend, etag));
                    }
                }
                // If we have complex area calculation, we should consume the
                // intermediate subcurves to optimize memory footprint
                if (linkCount >= AreaOp.MAX_LINK_COUNT) {
                    this.consumeSubCurves(subcurves, chains, ret);
                    linkCount = 0;
                    chains.length = 0;
                    subcurves.length = 0;
                }
                linkCount += links.length;
                AreaOp.resolveLinks(subcurves, chains, links);
                links.length = 0;
                // Finally capture the bottom of the valid Y range as the top
                // of the next Y range.
                yrange[0] = yend;
            }
            this.consumeSubCurves(subcurves, chains, ret);
            return ret;
        }

        /** Links the chains left open by the bands so far into closed curves, which it adds to <code>subcurves</code>. */
        private static finalizeSubCurves(subcurves: CurveLink[], chains: ChainEnd[]): void {
            const numchains = chains.length;
            if (numchains === 0) {
                return;
            }
            for (let i = 1; i < numchains; i += 2) {
                const open = chains[i - 1];
                const close = chains[i];
                const subcurve = open.linkTo(close);
                if (subcurve != null) {
                    subcurves.push(subcurve);
                }
            }
            chains.length = 0;
        }

        /** Joins the links of a band to the open chains of the bands above, in their left to right order, and leaves the chains still open in <code>chains</code>. */
        private static resolveLinks(subcurves: CurveLink[], chains: ChainEnd[], links: CurveLink[]): void {
            const linklist: (CurveLink | undefined)[] = links.slice();
            linklist.push(undefined, undefined);
            const endlist: (ChainEnd | undefined)[] = chains.slice();
            endlist.push(undefined, undefined);
            let curchain = 0;
            let curlink = 0;
            chains.length = 0;
            let chain = endlist[0];
            let nextchain = endlist[1];
            let link = linklist[0];
            let nextlink = linklist[1];
            while (chain !== undefined || link !== undefined) {
                let connectchains = link === undefined;
                let connectlinks = chain === undefined;
                if (!connectchains && !connectlinks) {
                    // assert(link != null && chain != null);
                    connectchains = (curchain & 1) === 0 && chain!.getX() === nextchain!.getX();
                    connectlinks = (curlink & 1) === 0 && link!.getX() === nextlink!.getX();
                    if (!connectchains && !connectlinks) {
                        const cx = chain!.getX();
                        const lx = link!.getX();
                        connectchains = nextchain !== undefined && cx < lx && AreaOp.obstructs(nextchain.getX(), lx, curchain);
                        connectlinks = nextlink !== undefined && lx < cx && AreaOp.obstructs(nextlink.getX(), cx, curlink);
                    }
                }
                if (connectchains) {
                    const subcurve = chain!.linkTo(nextchain!);
                    if (subcurve != null) {
                        subcurves.push(subcurve);
                    }
                    curchain += 2;
                    chain = endlist[curchain];
                    nextchain = endlist[curchain + 1];
                }
                if (connectlinks) {
                    const openend = new ChainEnd(link!, null);
                    const closeend = new ChainEnd(nextlink!, openend);
                    openend.setOtherEnd(closeend);
                    chains.push(openend, closeend);
                    curlink += 2;
                    link = linklist[curlink];
                    nextlink = linklist[curlink + 1];
                }
                if (!connectchains && !connectlinks) {
                    // assert(link != null);
                    // assert(chain != null);
                    // assert(chain.getEtag() == link.getEtag());
                    chain!.addLink(link!);
                    chains.push(chain!);
                    curchain++;
                    chain = nextchain;
                    nextchain = endlist[curchain + 1];
                    curlink++;
                    link = nextlink;
                    nextlink = linklist[curlink + 1];
                }
            }
        }

        private static obstructs(v1: number, v2: number, phase: number): boolean {
            return (phase & 1) === 0 ? v1 <= v2 : v1 < v2;
        }
    }

    export namespace AreaOp {
        /** The operations on two areas: a classification of the band's edges by whether the sweep is inside the left operand and the right one. */
        export abstract class CAGOp extends AreaOp {
            public static readonly __class: string = "sun.awt.geom.AreaOp.CAGOp";

            private inLeft: boolean = false;

            private inRight: boolean = false;

            private inResult: boolean = false;

            public newRow(): void {
                this.inLeft = false;
                this.inRight = false;
                this.inResult = false;
            }

            public classify(e: Edge): number {
                if (e.getCurveTag() === AreaOp.CTAG_LEFT) {
                    this.inLeft = !this.inLeft;
                } else {
                    this.inRight = !this.inRight;
                }
                const newClass = this.newClassification(this.inLeft, this.inRight);
                if (this.inResult === newClass) {
                    return AreaOp.ETAG_IGNORE;
                }
                this.inResult = newClass;
                return newClass ? AreaOp.ETAG_ENTER : AreaOp.ETAG_EXIT;
            }

            public getState(): number {
                return this.inResult ? AreaOp.RSTAG_INSIDE : AreaOp.RSTAG_OUTSIDE;
            }

            /** Tells whether the sweep is inside the result, given whether it is inside each operand. */
            public abstract newClassification(inLeft: boolean, inRight: boolean): boolean;
        }

        /** The union. */
        export class AddOp extends CAGOp {
            public static readonly __class: string = "sun.awt.geom.AreaOp.AddOp";

            public newClassification(inLeft: boolean, inRight: boolean): boolean {
                return inLeft || inRight;
            }
        }

        /** The left operand without the right one. */
        export class SubOp extends CAGOp {
            public static readonly __class: string = "sun.awt.geom.AreaOp.SubOp";

            public newClassification(inLeft: boolean, inRight: boolean): boolean {
                return inLeft && !inRight;
            }
        }

        /** The intersection. */
        export class IntOp extends CAGOp {
            public static readonly __class: string = "sun.awt.geom.AreaOp.IntOp";

            public newClassification(inLeft: boolean, inRight: boolean): boolean {
                return inLeft && inRight;
            }
        }

        /** The exclusive or. */
        export class XorOp extends CAGOp {
            public static readonly __class: string = "sun.awt.geom.AreaOp.XorOp";

            public newClassification(inLeft: boolean, inRight: boolean): boolean {
                return inLeft !== inRight;
            }
        }

        /** The area of a path under the non-zero winding rule: inside while the curves' directions do not cancel. */
        export class NZWindOp extends AreaOp {
            public static readonly __class: string = "sun.awt.geom.AreaOp.NZWindOp";

            private count: number = 0;

            public newRow(): void {
                this.count = 0;
            }

            public classify(e: Edge): number {
                // Note: the right curves should be an empty set with this op...
                // assert(e.getCurveTag() == CTAG_LEFT);
                let newCount = this.count;
                const type = newCount === 0 ? AreaOp.ETAG_ENTER : AreaOp.ETAG_IGNORE;
                newCount += e.getCurve().getDirection();
                this.count = newCount;
                return newCount === 0 ? AreaOp.ETAG_EXIT : type;
            }

            public getState(): number {
                return this.count === 0 ? AreaOp.RSTAG_OUTSIDE : AreaOp.RSTAG_INSIDE;
            }
        }

        /** The area of a path under the even-odd rule: inside after an odd number of edges. */
        export class EOWindOp extends AreaOp {
            public static readonly __class: string = "sun.awt.geom.AreaOp.EOWindOp";

            private inside: boolean = false;

            public newRow(): void {
                this.inside = false;
            }

            public classify(e: Edge): number {
                // Note: the right curves should be an empty set with this op...
                // assert(e.getCurveTag() == CTAG_LEFT);
                const newInside = !this.inside;
                this.inside = newInside;
                return newInside ? AreaOp.ETAG_ENTER : AreaOp.ETAG_EXIT;
            }

            public getState(): number {
                return this.inside ? AreaOp.RSTAG_INSIDE : AreaOp.RSTAG_OUTSIDE;
            }
        }
    }
}
