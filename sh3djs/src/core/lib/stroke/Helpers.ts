/*
 * Copyright (c) 2007, 2011, Oracle and/or its affiliates. All rights reserved.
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
// sun.java2d.pisces.Helpers: our TypeScript port of OpenJDK 8's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/stroke/strokes.txt: stroke.min.js).
/**
 * The helpers of the Pisces stroker: the roots of quadratic and cubic polynomials, the subdivision of quadratic and cubic curves, and a few array
 * and length functions. The arithmetic is double, as stroke.min.js's (ruling L2-C), where Java's is float.
 */
namespace sun.java2d.pisces.Helpers {
    /** Tells whether <code>y</code> is within <code>err</code> of <code>x</code>. */
    export function within(x: number, y: number, err: number): boolean {
        const d = y - x;
        return d <= err && d >= -err;
    }

    /**
     * Puts the real roots of a*t^2 + b*t + c in <code>zeroes</code> from <code>off</code> (two for a positive discriminant, one for a zero one or for
     * a line, none otherwise) and returns how many.
     */
    export function quadraticRoots(a: number, b: number, c: number, zeroes: number[], off: number): number {
        let ret = off;
        if (a !== 0) {
            const dis = b * b - 4 * a * c;
            if (dis > 0) {
                const sqrtDis = Math.sqrt(dis);
                if (b >= 0) {
                    zeroes[ret++] = (2 * c) / (-b - sqrtDis);
                    zeroes[ret++] = (-b - sqrtDis) / (2 * a);
                } else {
                    zeroes[ret++] = (-b + sqrtDis) / (2 * a);
                    zeroes[ret++] = (2 * c) / (-b + sqrtDis);
                }
            } else if (dis === 0) {
                zeroes[ret++] = (-b) / (2 * a);
            }
        } else if (b !== 0) {
            zeroes[ret++] = (-c) / b;
        }
        return ret - off;
    }

    /**
     * Puts the real roots of d*t^3 + a*t^2 + b*t + c that lie in [A, B) in <code>pts</code> from <code>off</code> and returns how many. The real root
     * of the single-root case is computed with <code>Math.pow(x, 1 / 3)</code> as stroke.min.js does (Java's is <code>cbrt</code>): it gives NaN for a
     * negative x, and a NaN is dropped by the filter (ruling L2-T5-3).
     */
    export function cubicRootsInAB(d: number, a: number, b: number, c: number, pts: number[], off: number, A: number, B: number): number {
        if (d === 0) {
            const num = quadraticRoots(a, b, c, pts, off);
            return filterOutNotInAB(pts, off, num, A, B) - off;
        }
        a /= d;
        b /= d;
        c /= d;
        const sqA = a * a;
        const p = 1 / 3 * (-1 / 3 * sqA + b);
        const q = 1 / 2 * (2 / 27 * a * sqA - 1 / 3 * a * b + c);
        const cbP = p * p * p;
        const D = q * q + cbP;
        let num: number;
        if (D < 0) {
            const phi = 1 / 3 * Math.acos(-q / Math.sqrt(-cbP));
            const t = 2 * Math.sqrt(-p);
            pts[off + 0] = t * Math.cos(phi);
            pts[off + 1] = -t * Math.cos(phi + Math.PI / 3);
            pts[off + 2] = -t * Math.cos(phi - Math.PI / 3);
            num = 3;
        } else {
            const sqrtD = Math.sqrt(D);
            const u = Math.pow(sqrtD - q, 1 / 3);
            const v = -Math.pow(sqrtD + q, 1 / 3);
            pts[off] = u + v;
            num = 1;
            if (within(D, 0, 1e-8)) {
                pts[off + 1] = -(pts[off] / 2);
                num = 2;
            }
        }
        const sub = 1 / 3 * a;
        for (let i = 0; i < num; ++i) {
            pts[off + i] -= sub;
        }
        return filterOutNotInAB(pts, off, num, A, B) - off;
    }

    /**
     * Keeps the numbers of <code>nums[off, off + len)</code> that lie in [a, b), moved to <code>off</code>, and returns the index after the last
     * one kept.
     */
    export function filterOutNotInAB(nums: number[], off: number, len: number, a: number, b: number): number {
        let ret = off;
        for (let i = off; i < off + len; i++) {
            if (nums[i] >= a && nums[i] < b) {
                nums[ret++] = nums[i];
            }
        }
        return ret;
    }

    /** Returns the length of the line from (x1, y1) to (x2, y2). */
    export function linelen(x1: number, y1: number, x2: number, y2: number): number {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /** Sorts <code>a[off, off + len)</code> in place by insertion. */
    export function isort(a: number[], off: number, len: number): void {
        for (let i = off + 1; i < off + len; i++) {
            const ai = a[i];
            let j = i - 1;
            for (; j >= off && a[j] > ai; j--) {
                a[j + 1] = a[j];
            }
            a[j + 1] = ai;
        }
    }

    /**
     * Splits the quadratic (type 6) or cubic (type 8) curve at <code>src[srcoff]</code> in two at its middle: the left half goes to
     * <code>left[leftoff]</code>, the right half to <code>right[rightoff]</code>. The arrays may be one, and the offsets overlap the source: the
     * source is read before anything is written.
     */
    export function subdivide(src: number[], srcoff: number, left: number[], leftoff: number, right: number[], rightoff: number, type: number): void {
        if (type === 6) {
            subdivideQuad(src, srcoff, left, leftoff, right, rightoff);
        } else {
            subdivideCubic(src, srcoff, left, leftoff, right, rightoff);
        }
    }

    function subdivideCubic(src: number[], srcoff: number, left: number[], leftoff: number, right: number[], rightoff: number): void {
        let x1 = src[srcoff + 0];
        let y1 = src[srcoff + 1];
        let ctrlx1 = src[srcoff + 2];
        let ctrly1 = src[srcoff + 3];
        let ctrlx2 = src[srcoff + 4];
        let ctrly2 = src[srcoff + 5];
        let x2 = src[srcoff + 6];
        let y2 = src[srcoff + 7];
        left[leftoff + 0] = x1;
        left[leftoff + 1] = y1;
        right[rightoff + 6] = x2;
        right[rightoff + 7] = y2;
        x1 = (x1 + ctrlx1) / 2;
        y1 = (y1 + ctrly1) / 2;
        x2 = (x2 + ctrlx2) / 2;
        y2 = (y2 + ctrly2) / 2;
        let centerx = (ctrlx1 + ctrlx2) / 2;
        let centery = (ctrly1 + ctrly2) / 2;
        ctrlx1 = (x1 + centerx) / 2;
        ctrly1 = (y1 + centery) / 2;
        ctrlx2 = (x2 + centerx) / 2;
        ctrly2 = (y2 + centery) / 2;
        centerx = (ctrlx1 + ctrlx2) / 2;
        centery = (ctrly1 + ctrly2) / 2;
        left[leftoff + 2] = x1;
        left[leftoff + 3] = y1;
        left[leftoff + 4] = ctrlx1;
        left[leftoff + 5] = ctrly1;
        left[leftoff + 6] = centerx;
        left[leftoff + 7] = centery;
        right[rightoff + 0] = centerx;
        right[rightoff + 1] = centery;
        right[rightoff + 2] = ctrlx2;
        right[rightoff + 3] = ctrly2;
        right[rightoff + 4] = x2;
        right[rightoff + 5] = y2;
    }

    function subdivideCubicAt(t: number, src: number[], srcoff: number, left: number[], leftoff: number, right: number[], rightoff: number): void {
        let x1 = src[srcoff + 0];
        let y1 = src[srcoff + 1];
        let ctrlx1 = src[srcoff + 2];
        let ctrly1 = src[srcoff + 3];
        let ctrlx2 = src[srcoff + 4];
        let ctrly2 = src[srcoff + 5];
        let x2 = src[srcoff + 6];
        let y2 = src[srcoff + 7];
        left[leftoff + 0] = x1;
        left[leftoff + 1] = y1;
        right[rightoff + 6] = x2;
        right[rightoff + 7] = y2;
        x1 = x1 + t * (ctrlx1 - x1);
        y1 = y1 + t * (ctrly1 - y1);
        x2 = ctrlx2 + t * (x2 - ctrlx2);
        y2 = ctrly2 + t * (y2 - ctrly2);
        let centerx = ctrlx1 + t * (ctrlx2 - ctrlx1);
        let centery = ctrly1 + t * (ctrly2 - ctrly1);
        ctrlx1 = x1 + t * (centerx - x1);
        ctrly1 = y1 + t * (centery - y1);
        ctrlx2 = centerx + t * (x2 - centerx);
        ctrly2 = centery + t * (y2 - centery);
        centerx = ctrlx1 + t * (ctrlx2 - ctrlx1);
        centery = ctrly1 + t * (ctrly2 - ctrly1);
        left[leftoff + 2] = x1;
        left[leftoff + 3] = y1;
        left[leftoff + 4] = ctrlx1;
        left[leftoff + 5] = ctrly1;
        left[leftoff + 6] = centerx;
        left[leftoff + 7] = centery;
        right[rightoff + 0] = centerx;
        right[rightoff + 1] = centery;
        right[rightoff + 2] = ctrlx2;
        right[rightoff + 3] = ctrly2;
        right[rightoff + 4] = x2;
        right[rightoff + 5] = y2;
    }

    function subdivideQuad(src: number[], srcoff: number, left: number[], leftoff: number, right: number[], rightoff: number): void {
        let x1 = src[srcoff + 0];
        let y1 = src[srcoff + 1];
        let ctrlx = src[srcoff + 2];
        let ctrly = src[srcoff + 3];
        let x2 = src[srcoff + 4];
        let y2 = src[srcoff + 5];
        left[leftoff + 0] = x1;
        left[leftoff + 1] = y1;
        right[rightoff + 4] = x2;
        right[rightoff + 5] = y2;
        x1 = (x1 + ctrlx) / 2;
        y1 = (y1 + ctrly) / 2;
        x2 = (x2 + ctrlx) / 2;
        y2 = (y2 + ctrly) / 2;
        ctrlx = (x1 + x2) / 2;
        ctrly = (y1 + y2) / 2;
        left[leftoff + 2] = x1;
        left[leftoff + 3] = y1;
        left[leftoff + 4] = ctrlx;
        left[leftoff + 5] = ctrly;
        right[rightoff + 0] = ctrlx;
        right[rightoff + 1] = ctrly;
        right[rightoff + 2] = x2;
        right[rightoff + 3] = y2;
    }

    function subdivideQuadAt(t: number, src: number[], srcoff: number, left: number[], leftoff: number, right: number[], rightoff: number): void {
        let x1 = src[srcoff + 0];
        let y1 = src[srcoff + 1];
        let ctrlx = src[srcoff + 2];
        let ctrly = src[srcoff + 3];
        let x2 = src[srcoff + 4];
        let y2 = src[srcoff + 5];
        left[leftoff + 0] = x1;
        left[leftoff + 1] = y1;
        right[rightoff + 4] = x2;
        right[rightoff + 5] = y2;
        x1 = x1 + t * (ctrlx - x1);
        y1 = y1 + t * (ctrly - y1);
        x2 = ctrlx + t * (x2 - ctrlx);
        y2 = ctrly + t * (y2 - ctrly);
        ctrlx = x1 + t * (x2 - x1);
        ctrly = y1 + t * (y2 - y1);
        left[leftoff + 2] = x1;
        left[leftoff + 3] = y1;
        left[leftoff + 4] = ctrlx;
        left[leftoff + 5] = ctrly;
        right[rightoff + 0] = ctrlx;
        right[rightoff + 1] = ctrly;
        right[rightoff + 2] = x2;
        right[rightoff + 3] = y2;
    }

    /**
     * Splits the quadratic (size 6) or cubic (size 8) curve at <code>src[srcoff]</code> at the parameter <code>t</code>, as <code>subdivide</code>
     * does at the middle.
     */
    export function subdivideAt(t: number, src: number[], srcoff: number, left: number[], leftoff: number, right: number[], rightoff: number,
                                size: number): void {
        if (size === 8) {
            subdivideCubicAt(t, src, srcoff, left, leftoff, right, rightoff);
        } else {
            subdivideQuadAt(t, src, srcoff, left, leftoff, right, rightoff);
        }
    }
}
