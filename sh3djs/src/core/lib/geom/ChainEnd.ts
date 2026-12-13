/*
 * Copyright (c) 1998, Oracle and/or its affiliates. All rights reserved.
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
// sun.awt.geom.ChainEnd: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * One end of a chain of curve links under construction: the chain's first link and last link, the end at its other side and whether this
 * end is where the outline enters or leaves.
 */
namespace sun.awt.geom {
    export class ChainEnd {
        public static readonly __class: string = "sun.awt.geom.ChainEnd";

        private head: CurveLink;

        private tail: CurveLink;

        private partner: ChainEnd | null;

        private etag: number;

        public constructor(first: CurveLink, partner: ChainEnd | null) {
            this.head = first;
            this.tail = first;
            this.partner = partner;
            this.etag = first.getEdgeTag();
        }

        public setOtherEnd(partner: ChainEnd): void {
            this.partner = partner;
        }

        /** Joins this end to another one, and returns the closed chain when that closes a curve, else null. */
        public linkTo(that: ChainEnd): CurveLink | null {
            let enter: ChainEnd;
            let exit: ChainEnd;
            if (this.etag === AreaOp.ETAG_ENTER) {
                enter = this;
                exit = that;
            } else {
                enter = that;
                exit = this;
            }
            // Now make sure these ChainEnds are not linked to any others...
            this.etag = AreaOp.ETAG_IGNORE;
            that.etag = AreaOp.ETAG_IGNORE;
            // Now link everything up...
            enter.tail.setNext(exit.head);
            enter.tail = exit.tail;
            if (this.partner === that) {
                // Curve has closed on itself...
                return enter.head;
            }
            // Link this chain into one end of the chain formed by the partners
            const otherenter = exit.partner!;
            const otherexit = enter.partner!;
            otherenter.partner = otherexit;
            otherexit.partner = otherenter;
            if (enter.head.getYTop() < otherenter.head.getYTop()) {
                enter.tail.setNext(otherenter.head);
                otherenter.head = enter.head;
            } else {
                otherexit.tail.setNext(enter.head);
                otherexit.tail = enter.tail;
            }
            return null;
        }

        /** Adds a link at the end of the chain this end is the end of: after the tail where the outline enters, before the head where it leaves. */
        public addLink(newlink: CurveLink): void {
            if (this.etag === AreaOp.ETAG_ENTER) {
                this.tail.setNext(newlink);
                this.tail = newlink;
            } else {
                newlink.setNext(this.head);
                this.head = newlink;
            }
        }

        public getX(): number {
            if (this.etag === AreaOp.ETAG_ENTER) {
                return this.tail.getXBot();
            } else {
                return this.head.getXBot();
            }
        }
    }
}
