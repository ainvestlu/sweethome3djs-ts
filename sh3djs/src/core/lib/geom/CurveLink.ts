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
// sun.awt.geom.CurveLink: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A part of a curve, between two heights, that belongs to the outline of the result of an area operation, linked to the next part of the
 * same chain.
 */
namespace sun.awt.geom {
    export class CurveLink {
        public static readonly __class: string = "sun.awt.geom.CurveLink";

        private readonly curve: Curve;

        private ytop: number;

        private ybot: number;

        private readonly etag: number;

        private next: CurveLink | null = null;

        public constructor(curve: Curve, ystart: number, yend: number, etag: number) {
            this.curve = curve;
            this.ytop = ystart;
            this.ybot = yend;
            this.etag = etag;
        }

        /** Absorbs the link when it continues this one on the same curve with the same tag, and tells whether it did. */
        public absorb(link: CurveLink): boolean {
            if (this.curve !== link.curve || this.etag !== link.etag || this.ybot < link.ytop || this.ytop > link.ybot) {
                return false;
            }
            this.ytop = Math.min(this.ytop, link.ytop);
            this.ybot = Math.max(this.ybot, link.ybot);
            return true;
        }

        /** Returns the part of the curve between the two heights, running in the direction of the link's tag. */
        public getSubCurve(): Curve {
            if (this.ytop === this.curve.getYTop() && this.ybot === this.curve.getYBot()) {
                return this.curve.getWithDirection(this.etag);
            }
            return this.curve.getSubCurve(this.ytop, this.ybot, this.etag);
        }

        /** Returns the move to that starts the part, as a curve of order 0. */
        public getMoveto(): Order0 {
            return new Order0(this.getXTop(), this.getYTop());
        }

        public getXTop(): number {
            return this.curve.XforY(this.ytop);
        }

        public getYTop(): number {
            return this.ytop;
        }

        public getXBot(): number {
            return this.curve.XforY(this.ybot);
        }

        public getX(): number {
            return this.curve.XforY(this.ytop);
        }

        public getEdgeTag(): number {
            return this.etag;
        }

        public setNext(link: CurveLink | null): void {
            this.next = link;
        }

        public getNext(): CurveLink | null {
            return this.next;
        }
    }
}
