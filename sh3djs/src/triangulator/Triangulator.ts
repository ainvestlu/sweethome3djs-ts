/*
 * Converted from Sweet Home 3D JS 7.5.2's Triangulator.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * Triangulator.js
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Copyright (c) 2007 Sun Microsystems, Inc. All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 *
 * - Redistribution of source code must retain the above copyright
 *   notice, this list of conditions and the following disclaimer.
 *
 * - Redistribution in binary form must reproduce the above copyright
 *   notice, this list of conditions and the following disclaimer in
 *   the documentation and/or other materials provided with the
 *   distribution.
 *
 * Neither the name of Sun Microsystems, Inc. or the names of
 * contributors may be used to endorse or promote products derived
 * from this software without specific prior written permission.
 *
 * This software is provided "AS IS," without a warranty of any
 * kind. ALL EXPRESS OR IMPLIED CONDITIONS, REPRESENTATIONS AND
 * WARRANTIES, INCLUDING ANY IMPLIED WARRANTY OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE OR NON-INFRINGEMENT, ARE HEREBY
 * EXCLUDED. SUN MICROSYSTEMS, INC. ("SUN") AND ITS LICENSORS SHALL
 * NOT BE LIABLE FOR ANY DAMAGES SUFFERED BY LICENSEE AS A RESULT OF
 * USING, MODIFYING OR DISTRIBUTING THIS SOFTWARE OR ITS
 * DERIVATIVES. IN NO EVENT WILL SUN OR ITS LICENSORS BE LIABLE FOR
 * ANY LOST REVENUE, PROFIT OR DATA, OR FOR DIRECT, INDIRECT, SPECIAL,
 * CONSEQUENTIAL, INCIDENTAL OR PUNITIVE DAMAGES, HOWEVER CAUSED AND
 * REGARDLESS OF THE THEORY OF LIABILITY, ARISING OUT OF THE USE OF OR
 * INABILITY TO USE THIS SOFTWARE, EVEN IF SUN HAS BEEN ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGES.
 *
 * You acknowledge that this software is not designed, licensed or
 * intended for use in the design, construction, operation or
 * maintenance of any nuclear facility.
 */

// Java 3D com.sun.j3d.utils.geometry.Triangulator class translated to Javascript

/**
 * Triangulator class.
 * @author Emmanuel Puybaret
 */
class Triangulator {
    /** The tolerance of Java3D's Triangulator, <code>Triangulator.ZERO</code>. */
    private static readonly ZERO: number = 1.0e-8;

    private vertices: ArrayLike<number>[] = [];

    private loops: number[] = [];

    private chains: number[] = [];

    private points: number[][] = [];

    private numPoints = 0;

    private triangles: Triangulator.Triangle[] = [];

    private list: Triangulator.ListNode[] = [];

    private firstNode = 0;

    // For Clean class
    private pointsUnsorted: number[][] = [];

    private maxNumPUnsorted = 0;

    // For NoHash class
    private loopMin = 0;

    private loopMax = 0;

    private vertexList: Triangulator.PointNode[] = [];

    private reflexVertices = 0;

    private numReflex = 0;

    // For Bridge class
    private distances: Triangulator.Distance[] = [];

    private maxNumDist = 0;

    // For Heap class
    private heap: Triangulator.HeapNode[] = [];

    private numHeap = 0;

    private numZero = 0;

    private ccwLoop = true;

    private epsilon = 1.0e-12;

    /**
     * Triangulates the polygons described by the 5 first parameters into the 3 last arrays.
     */
    public triangulate(vertices: ArrayLike<number>[], vertexIndices: number[], textureCoordinateIndices: number[] | null, normalIndices: number[] | null,
                       stripCounts: number[] | null, triangleCoordinateIndices: number[], triangleTextureCoordinateIndices: number[],
                       triangleNormalIndices: number[]): void {
        this.vertices = vertices;
        this.maxNumDist = 0;
        this.maxNumPUnsorted = 0;
        this.loops = [];
        this.list = [];
        this.numReflex = 0;
        this.numPoints = 0;
        const strips = stripCounts == null ? [vertexIndices.length] : stripCounts;
        let index = 0;
        for (let j = 0; j < strips.length; j++) {
            const currLoop = this.makeLoopHeader();
            let lastInd = this.loops[currLoop];
            for (let k = 0; k < strips[j]; k++) {
                const ind = this.list.length;
                this.list.push(new Triangulator.ListNode(vertexIndices[index]));
                this.insertAfter(lastInd, ind);
                this.list[ind].vcntIndex = index;
                lastInd = ind;
                index++;
            }
            this.deleteHook(currLoop);
        }

        this.triangles = [];
        this.epsilon = Triangulator.ZERO;
        let reset = false;
        const done = [false];
        for (let j = 0; j < strips.length; j++) {
            this.ccwLoop = true;
            if (!this.simpleFace(this.loops[j])) {
                this.preProcessList(j);
                this.projectFace(j);
                this.cleanPolyhedralFace(j);
                this.determineOrientation(this.loops[j]);
                this.classifyAngles(this.loops[j]);
                this.resetPolyList(this.loops[j]);
                this.prepareNoHashPoints(j);
                this.classifyEars(this.loops[j]);
                done[0] = false;

                // Triangulate the polygon
                while (!done[0]) {
                    if (!this.clipEar(done)) {
                        const ind = this.getNode();
                        this.resetPolyList(ind);
                        if (reset) {
                            this.loops[j] = ind;
                            if (this.desperate(ind, j, done)) {
                                this.letsHope(ind);
                            } else {
                                reset = false;
                            }
                        } else {
                            this.classifyEars(ind);
                            reset = true;
                        }
                    } else {
                        reset = false;
                    }

                    if (done[0]) {
                        const ind = this.getNextChain();
                        if (ind >= 0) {
                            this.resetPolyList(ind);
                            this.loops[j] = ind;
                            this.prepareNoHashPoints(j);
                            this.classifyEars(ind);
                            reset = false;
                            done[0] = false;
                        }
                    }
                }
            }
        }

        this.copyToTriangles(vertexIndices, textureCoordinateIndices, normalIndices,
            triangleCoordinateIndices, triangleTextureCoordinateIndices, triangleNormalIndices);
    }

    private preProcessList(i1: number): void {
        this.resetPolyList(this.loops[i1]);
        const tInd = this.loops[i1];
        let tInd1 = tInd;
        let tInd2 = this.list[tInd1].next;
        while (tInd2 !== tInd) {
            if (this.list[tInd1].index === this.list[tInd2].index) {
                this.deleteLinks(tInd2);
            }
            tInd1 = this.list[tInd1].next;
            tInd2 = this.list[tInd1].next;
        }
    }

    private copyToTriangles(vertexIndices: number[], textureCoordinateIndices: number[] | null, normalIndices: number[] | null,
                            triangleCoordinateIndices: number[], triangleTextureCoordinateIndices: number[], triangleNormalIndices: number[]): void {
        for (let i = 0; i < this.triangles.length; i++) {
            triangleCoordinateIndices.push(vertexIndices[this.list[this.triangles[i].v1].vcntIndex]);
            triangleCoordinateIndices.push(vertexIndices[this.list[this.triangles[i].v2].vcntIndex]);
            triangleCoordinateIndices.push(vertexIndices[this.list[this.triangles[i].v3].vcntIndex]);
        }

        if (textureCoordinateIndices != null && textureCoordinateIndices.length > 0) {
            for (let i = 0; i < this.triangles.length; i++) {
                triangleTextureCoordinateIndices.push(textureCoordinateIndices[this.list[this.triangles[i].v1].vcntIndex]);
                triangleTextureCoordinateIndices.push(textureCoordinateIndices[this.list[this.triangles[i].v2].vcntIndex]);
                triangleTextureCoordinateIndices.push(textureCoordinateIndices[this.list[this.triangles[i].v3].vcntIndex]);
            }
        }

        if (normalIndices != null && normalIndices.length > 0) {
            for (let i = 0; i < this.triangles.length; i++) {
                triangleNormalIndices.push(normalIndices[this.list[this.triangles[i].v1].vcntIndex]);
                triangleNormalIndices.push(normalIndices[this.list[this.triangles[i].v2].vcntIndex]);
                triangleNormalIndices.push(normalIndices[this.list[this.triangles[i].v3].vcntIndex]);
            }
        }
    }

    // Methods of handling ListNode.
    private isInPolyList(ind: number): boolean {
        return ind >= 0 && ind < this.list.length;
    }

    private updateIndex(ind: number, index: number): void {
        this.list[ind].index = index;
    }

    private getAngle(ind: number): number {
        return this.list[ind].convex;
    }

    private setAngle(ind: number, convex: number): void {
        this.list[ind].convex = convex;
    }

    private resetPolyList(ind: number): void {
        this.firstNode = ind;
    }

    private getNode(): number {
        return this.firstNode;
    }

    private deleteHook(currLoop: number): void {
        const ind1 = this.loops[currLoop];
        const ind2 = this.list[ind1].next;
        if (this.isInPolyList(ind1) && this.isInPolyList(ind2)) {
            this.deleteLinks(ind1);
            this.loops[currLoop] = ind2;
        }
    }

    private deleteLinks(ind: number): void {
        if (this.isInPolyList(ind) && this.isInPolyList(this.list[ind].prev) && this.isInPolyList(this.list[ind].next)) {
            if (this.firstNode === ind) {
                this.firstNode = this.list[ind].next;
            }

            this.list[this.list[ind].next].prev = this.list[ind].prev;
            this.list[this.list[ind].prev].next = this.list[ind].next;
            this.list[ind].prev = this.list[ind].next = ind;
        }
    }

    private storeChain(ind: number): void {
        this.chains.push(ind);
    }

    /**
     * Returns the next chain to triangulate, or -1 when there is none left.
     */
    private getNextChain(): number {
        const chain = this.chains.pop();
        return chain === undefined ? -1 : chain;
    }

    private splitSplice(ind1: number, ind2: number, ind3: number, ind4: number): void {
        this.list[ind1].next = ind4;
        this.list[ind4].prev = ind1;
        this.list[ind2].prev = ind3;
        this.list[ind3].next = ind2;
    }

    private makeHook(): number {
        const node = new Triangulator.ListNode(-1);
        node.prev = this.list.length;
        node.next = this.list.length;
        this.list.push(node);
        return this.list.length - 1;
    }

    private makeLoopHeader(): number {
        this.loops.push(this.makeHook());
        return this.loops.length - 1;
    }

    private makeNode(index: number): number {
        this.list.push(new Triangulator.ListNode(index));
        return this.list.length - 1;
    }

    private insertAfter(ind1: number, ind2: number): void {
        if (this.isInPolyList(ind1) && this.isInPolyList(ind2)) {
            this.list[ind2].next = this.list[ind1].next;
            this.list[ind2].prev = ind1;
            this.list[ind1].next = ind2;
            const ind3 = this.list[ind2].next;

            if (this.isInPolyList(ind3)) {
                this.list[ind3].prev = ind2;
            }
        }
    }

    private fetchNextData(ind1: number): number {
        return this.list[ind1].next;
    }

    private fetchData(ind1: number): number {
        return this.list[ind1].index;
    }

    private fetchPrevData(ind1: number): number {
        return this.list[ind1].prev;
    }

    private swapLinks(ind1: number): void {
        let ind2 = this.list[ind1].next;
        this.list[ind1].next = this.list[ind1].prev;
        this.list[ind1].prev = ind2;
        let ind3 = ind2;
        while (ind2 !== ind1) {
            ind3 = this.list[ind2].next;
            this.list[ind2].next = this.list[ind2].prev;
            this.list[ind2].prev = ind3;
            ind2 = ind3;
        }
    }

    private storeTriangle(i: number, j: number, k: number): void {
        if (this.ccwLoop) {
            this.triangles.push(new Triangulator.Triangle(i, j, k));
        } else {
            this.triangles.push(new Triangulator.Triangle(j, i, k));
        }
    }

    private initPoints(number: number): void {
        this.points = [];
        for (let i = 0; i < number; i++) {
            this.points[i] = [0, 0];
        }
        this.numPoints = 0;
    }

    private storePoint(x: number, y: number): number {
        this.points[this.numPoints] = [x, y];
        return this.numPoints++;
    }

    // From Simple class
    private simpleFace(ind1: number): boolean {
        const ind0 = this.fetchPrevData(ind1);
        if (ind0 === ind1) {
            return true;
        }

        const ind2 = this.fetchNextData(ind1);
        if (ind0 === ind2) {
            return true;
        }

        const ind3 = this.fetchNextData(ind2);
        if (ind0 === ind3) {
            this.storeTriangle(ind1, ind2, ind3);
            return true;
        }

        const ind4 = this.fetchNextData(ind3);
        if (ind0 === ind4) {
            this.initPoints(5);
            const i1 = this.fetchData(ind1);
            const i2 = this.fetchData(ind2);
            const i3 = this.fetchData(ind3);
            const i4 = this.fetchData(ind4);

            const pq: number[] = [0, 0, 0];
            const pr: number[] = [0, 0, 0];
            const nr: number[] = [0, 0, 0];
            Triangulator.vectorSub(this.vertices[i1], this.vertices[i2], pq);
            Triangulator.vectorSub(this.vertices[i3], this.vertices[i2], pr);
            Triangulator.vectorProduct(pq, pr, nr);

            // The two coordinates kept are the ones of the plane the normal is the most perpendicular to
            const x = Math.abs(nr[0]);
            const y = Math.abs(nr[1]);
            const z = Math.abs(nr[2]);
            let u: number;
            let v: number;
            if (z >= x && z >= y) {
                u = 0;
                v = 1;
            } else if (x >= y && x >= z) {
                u = 2;
                v = 1;
            } else {
                u = 0;
                v = 2;
            }
            const corners = [i1, i2, i3, i4];
            for (let i = 0; i < 4; i++) {
                this.points[i + 1][0] = this.vertices[corners[i]][u];
                this.points[i + 1][1] = this.vertices[corners[i]][v];
            }
            this.numPoints = 5;

            const ori2 = this.orientation(1, 2, 3);
            const ori4 = this.orientation(1, 3, 4);
            if ((ori2 > 0 && ori4 > 0) || (ori2 < 0 && ori4 < 0)) {
                this.storeTriangle(ind1, ind2, ind3);
                this.storeTriangle(ind1, ind3, ind4);
            } else {
                this.storeTriangle(ind2, ind3, ind4);
                this.storeTriangle(ind2, ind4, ind1);
            }
            return true;
        }
        return false;
    }

    // Java3D computes in float (javax.vecmath's Tuple2f and Tuple3f hold floats and every operation of j3dutils.jar's Basic and Numerics is rounded
    // to a float, <code>Basic.divScalar</code> divides in double and rounds the result): each operation below is one <code>Math.fround</code>.

    /** J3U:Basic.vectorSub: result = u - v, rounded to float. */
    private static vectorSub(u: ArrayLike<number>, v: ArrayLike<number>, result: number[]): void {
        result[0] = Math.fround(u[0] - v[0]);
        result[1] = Math.fround(u[1] - v[1]);
        result[2] = Math.fround(u[2] - v[2]);
    }

    /** J3U:Basic.vectorAdd: result = u + v, rounded to float. */
    private static vectorAdd(u: ArrayLike<number>, v: ArrayLike<number>, result: number[]): void {
        result[0] = Math.fround(u[0] + v[0]);
        result[1] = Math.fround(u[1] + v[1]);
        result[2] = Math.fround(u[2] + v[2]);
    }

    /** J3U:Basic.lengthL2: the square root, in double, of the sum of squares rounded to float. */
    private static lengthL2(v: ArrayLike<number>): number {
        return Math.sqrt(Math.fround(Math.fround(Math.fround(v[0] * v[0]) + Math.fround(v[1] * v[1])) + Math.fround(v[2] * v[2])));
    }

    /** J3U:Basic.dotProduct. */
    private static dotProduct(u: ArrayLike<number>, v: ArrayLike<number>): number {
        return Math.fround(Math.fround(Math.fround(u[0] * v[0]) + Math.fround(u[1] * v[1])) + Math.fround(u[2] * v[2]));
    }

    /** J3U:Basic.dotProduct2D. */
    private static dotProduct2D(u: ArrayLike<number>, v: ArrayLike<number>): number {
        return Math.fround(Math.fround(u[0] * v[0]) + Math.fround(u[1] * v[1]));
    }

    /** J3U:Basic.vectorProduct: result = u x v, each product and difference rounded to float. */
    private static vectorProduct(u: ArrayLike<number>, v: ArrayLike<number>, result: number[]): void {
        const x = Math.fround(Math.fround(u[1] * v[2]) - Math.fround(u[2] * v[1]));
        const y = Math.fround(Math.fround(u[2] * v[0]) - Math.fround(u[0] * v[2]));
        const z = Math.fround(Math.fround(u[0] * v[1]) - Math.fround(u[1] * v[0]));
        result[0] = x;
        result[1] = y;
        result[2] = z;
    }

    /** J3U:Basic.divScalar: each component divided by d in double, then rounded to float. */
    private static divScalar(d: number, v: number[]): void {
        v[0] = Math.fround(v[0] / d);
        v[1] = Math.fround(v[1] / d);
        v[2] = Math.fround(v[2] / d);
    }

    /**
     * One coordinate of J3U:Matrix4f.transform(Point3f, Point3f) for the matrix Project.projectPoints builds, whose rows are the basis of the
     * projection (its translation is 0): the dot product of the row and the point, each product and sum rounded to float, the translation added last.
     */
    private static transform(row: ArrayLike<number>, p: ArrayLike<number>): number {
        return Math.fround(Math.fround(Math.fround(Math.fround(row[0] * p[0]) + Math.fround(row[1] * p[1])) + Math.fround(row[2] * p[2])) + 0);
    }

    /** J3U:Desperate.foundSplit: the middle of a segment, Basic.vectorAdd2D then multScalar2D(0.5): the sum rounded to float, then the product. */
    private static midpoint(p: ArrayLike<number>, q: ArrayLike<number>): number[] {
        return [Math.fround(Math.fround(p[0] + q[0]) * 0.5), Math.fround(Math.fround(p[1] + q[1]) * 0.5)];
    }

    /** J3U:Basic.vectorSub2D then dotProduct2D, as Numerics.isConvexAngle and recSpikeAngle use them: the dot product of (p - q) and (r - q). */
    private static dotProductOfDifferences(p: ArrayLike<number>, q: ArrayLike<number>, r: ArrayLike<number>): number {
        return Triangulator.dotProduct2D([Math.fround(p[0] - q[0]), Math.fround(p[1] - q[1])], [Math.fround(r[0] - q[0]), Math.fround(r[1] - q[1])]);
    }

    // From Numerics class
    private baseLength(u: ArrayLike<number>, v: ArrayLike<number>): number {
        return Math.abs(Math.fround(v[0] - u[0])) + Math.abs(Math.fround(v[1] - u[1]));
    }

    private inBetween(i1: number, i2: number, i3: number): boolean {
        return i1 <= i3 && i3 <= i2;
    }

    private strictlyInBetween(i1: number, i2: number, i3: number): boolean {
        return i1 < i3 && i3 < i2;
    }

    private stableDet2D(i: number, j: number, k: number): number {
        if (i === j || i === k || j === k) {
            return 0.0;
        }
        const numericsHP = this.points[i];
        const numericsHQ = this.points[j];
        const numericsHR = this.points[k];
        if (i < j) {
            if (j < k) {
                return this.det2D(numericsHP, numericsHQ, numericsHR);
            } else if (i < k) {
                return -this.det2D(numericsHP, numericsHR, numericsHQ);
            } else {
                return this.det2D(numericsHR, numericsHP, numericsHQ);
            }
        } else if (i < k) {
            return -this.det2D(numericsHQ, numericsHP, numericsHR);
        } else if (j < k) {
            return this.det2D(numericsHQ, numericsHR, numericsHP);
        } else {
            return -this.det2D(numericsHR, numericsHQ, numericsHP);
        }
    }

    private det2D(u: ArrayLike<number>, v: ArrayLike<number>, w: ArrayLike<number>): number {
        return Math.fround(Math.fround(Math.fround(u[0] - v[0]) * Math.fround(v[1] - w[1])) + Math.fround(Math.fround(v[1] - u[1]) * Math.fround(v[0] - w[0])));
    }

    private orientation(i: number, j: number, k: number): number {
        const numericsHDet = this.stableDet2D(i, j, k);
        if (numericsHDet < -this.epsilon) {
            return -1;
        } else if (!(numericsHDet <= this.epsilon)) {
            return 1;
        } else {
            return 0;
        }
    }

    private isInCone(i: number, j: number, k: number, l: number, convex: boolean): boolean {
        if (convex) {
            if (i !== j) {
                const numericsHOri1 = this.orientation(i, j, l);
                if (numericsHOri1 < 0) {
                    return false;
                } else if (numericsHOri1 === 0) {
                    if (i < j) {
                        if (!this.inBetween(i, j, l)) {
                            return false;
                        }
                    } else if (!this.inBetween(j, i, l)) {
                        return false;
                    }
                }
            }
            if (j !== k) {
                const numericsHOri2 = this.orientation(j, k, l);
                if (numericsHOri2 < 0) {
                    return false;
                } else if (numericsHOri2 === 0) {
                    if (j < k) {
                        if (!this.inBetween(j, k, l)) {
                            return false;
                        }
                    } else if (!this.inBetween(k, j, l)) {
                        return false;
                    }
                }
            }
        } else if (this.orientation(i, j, l) <= 0 && this.orientation(j, k, l) < 0) {
            return false;
        }
        return true;
    }

    private isConvexAngle(i: number, j: number, k: number, ind: number): number {
        if (i === j) {
            return 1;
        } else if (j === k) {
            return -1;
        } else {
            const numericsHOri1 = this.orientation(i, j, k);
            if (numericsHOri1 > 0) {
                return 1;
            } else if (numericsHOri1 < 0) {
                return -1;
            } else {
                const numericsHDot = Triangulator.dotProductOfDifferences(this.points[i], this.points[j], this.points[k]);
                if (numericsHDot < 0.0) {
                    return 0;
                } else {
                    return this.spikeAngle(i, j, k, ind);
                }
            }
        }
    }

    private isVertexInTriangle(i1: number, i2: number, i3: number, i4: number, type: number[]): boolean {
        let numericsHOri1 = this.orientation(i2, i3, i4);
        if (numericsHOri1 >= 0) {
            numericsHOri1 = this.orientation(i1, i2, i4);
            if (numericsHOri1 > 0) {
                numericsHOri1 = this.orientation(i3, i1, i4);
                if (numericsHOri1 > 0) {
                    type[0] = 0;
                    return true;
                } else if (numericsHOri1 === 0) {
                    type[0] = 1;
                    return true;
                }
            } else if (numericsHOri1 === 0) {
                numericsHOri1 = this.orientation(i3, i1, i4);
                if (numericsHOri1 > 0) {
                    type[0] = 2;
                    return true;
                } else if (numericsHOri1 === 0) {
                    type[0] = 3;
                    return true;
                }
            }
        }
        return false;
    }

    private segmentsIntersect(i1: number, i2: number, i3: number, i4: number): boolean {
        if (i1 === i2 || i3 === i4) {
            return false;
        }
        if (i1 === i3 && i2 === i4) {
            return true;
        }

        const ori3 = this.orientation(i1, i2, i3);
        const ori4 = this.orientation(i1, i2, i4);
        if ((ori3 === 1 && ori4 === 1) || (ori3 === -1 && ori4 === -1)) {
            return false;
        }
        if (ori3 === 0) {
            if (this.strictlyInBetween(i1, i2, i3)) {
                return true;
            }
            if (ori4 === 0) {
                if (this.strictlyInBetween(i1, i2, i4)) {
                    return true;
                }
            } else {
                return false;
            }
        } else if (ori4 === 0) {
            return this.strictlyInBetween(i1, i2, i4);
        }

        const ori1 = this.orientation(i3, i4, i1);
        const ori2 = this.orientation(i3, i4, i2);
        if ((ori1 <= 0 && ori2 <= 0) || (ori1 >= 0 && ori2 >= 0)) {
            return false;
        }
        return true;
    }

    private spikeAngle(i: number, j: number, k: number, ind: number): number {
        const ind1 = this.fetchPrevData(ind);
        const ind3 = this.fetchNextData(ind);
        return this.recSpikeAngle(i, j, k, ind1, ind3);
    }

    private recSpikeAngle(i1: number, i2: number, i3: number, ind1: number, ind3: number): number {
        if (ind1 === ind3) {
            return -2;
        }

        if (i1 !== i3) {
            const ii1 = i1 < i2 ? i1 : i2;
            const ii2 = i1 < i2 ? i2 : i1;
            if (this.inBetween(ii1, ii2, i3)) {
                const next = this.fetchNextData(ind3);
                const i4 = this.fetchData(next);
                if (ind1 === next) {
                    return 2;
                }
                const ori = this.orientation(i1, i3, i4);
                if (ori > 0) {
                    return 2;
                } else if (ori < 0) {
                    return -2;
                } else {
                    return this.recSpikeAngle(i1, i3, i4, ind1, next);
                }
            } else {
                const prev = this.fetchPrevData(ind1);
                const i0 = this.fetchData(prev);
                if (prev === ind3) {
                    return 2;
                }
                const ori = this.orientation(i0, i1, i3);
                if (ori > 0) {
                    return 2;
                } else if (ori < 0) {
                    return -2;
                } else {
                    return this.recSpikeAngle(i0, i1, i3, prev, ind3);
                }
            }
        } else {
            const i0 = i2;
            const prev = this.fetchPrevData(ind1);
            const j1 = this.fetchData(prev);
            if (prev === ind3) {
                return 2;
            }
            const next = this.fetchNextData(ind3);
            const j3 = this.fetchData(next);
            if (prev === next) {
                return 2;
            }
            const ori = this.orientation(j1, i1, j3);
            if (ori > 0) {
                if (this.orientation(j1, i1, i0) > 0 && this.orientation(i1, j3, i0) > 0) {
                    return -2;
                }
                return 2;
            } else if (ori < 0) {
                if (this.orientation(i1, j1, i0) > 0 && this.orientation(j3, i1, i0) > 0) {
                    return 2;
                }
                return -2;
            } else {
                const dot = Triangulator.dotProductOfDifferences(this.points[j1], this.points[i1], this.points[j3]);
                if (dot < 0.) {
                    if (this.orientation(i1, j1, i0) > 0) {
                        return 2;
                    } else {
                        return -2;
                    }
                } else {
                    return this.recSpikeAngle(j1, i1, j3, prev, next);
                }
            }
        }
    }

    private angle(p: ArrayLike<number>, p1: ArrayLike<number>, p2: ArrayLike<number>): number {
        const det = this.det2D(p2, p, p1);
        const sign = det <= this.epsilon ? (det < -this.epsilon ? -1 : 0) : 1;
        if (sign === 0) {
            return 0.0;
        }

        const v1 = [Math.fround(p1[0] - p[0]), Math.fround(p1[1] - p[1])];
        const v2 = [Math.fround(p2[0] - p[0]), Math.fround(p2[1] - p[1])];
        let angle1 = Math.atan2(v1[1], v1[0]);
        let angle2 = Math.atan2(v2[1], v2[0]);

        if (angle1 < 0.0) {
            angle1 += 2.0 * Math.PI;
        }
        if (angle2 < 0.0) {
            angle2 += 2.0 * Math.PI;
        }

        let angle = angle1 - angle2;
        if (angle > Math.PI) {
            angle = 2.0 * Math.PI - angle;
        } else if (angle < -Math.PI) {
            angle = 2.0 * Math.PI + angle;
        }

        if (sign === 1) {
            return angle < 0.0 ? -angle : angle;
        } else {
            return angle > 0.0 ? -angle : angle;
        }
    }

    // From Project class
    private projectFace(loop: number): void {
        const normal: number[] = [0, 0, 0];
        this.determineNormal(this.loops[loop], normal);
        this.projectPoints(loop, normal);
    }

    private determineNormal(ind: number, normal: number[]): void {
        let ind1 = ind;
        const i1 = this.fetchData(ind1);
        const ind0 = this.fetchPrevData(ind1);
        const i0 = this.fetchData(ind0);
        let ind2 = this.fetchNextData(ind1);
        let i2 = this.fetchData(ind2);
        const pq: number[] = [0, 0, 0];
        const pr: number[] = [0, 0, 0];
        const nr: number[] = [0, 0, 0];
        Triangulator.vectorSub(this.vertices[i0], this.vertices[i1], pq);
        Triangulator.vectorSub(this.vertices[i2], this.vertices[i1], pr);
        Triangulator.vectorProduct(pq, pr, nr);
        let d = Triangulator.lengthL2(nr);
        if (!(d <= Triangulator.ZERO)) {
            Triangulator.divScalar(d, nr);
            normal[0] = nr[0];
            normal[1] = nr[1];
            normal[2] = nr[2];
        } else {
            normal[0] = normal[1] = normal[2] = 0.;
        }

        pq[0] = pr[0];
        pq[1] = pr[1];
        pq[2] = pr[2];
        ind1 = ind2;
        ind2 = this.fetchNextData(ind1);
        i2 = this.fetchData(ind2);
        while (ind1 !== ind) {
            Triangulator.vectorSub(this.vertices[i2], this.vertices[i1], pr);
            Triangulator.vectorProduct(pq, pr, nr);
            d = Triangulator.lengthL2(nr);
            if (!(d <= Triangulator.ZERO)) {
                Triangulator.divScalar(d, nr);
                if (Triangulator.dotProduct(normal, nr) < 0.) {
                    nr[0] = -nr[0];
                    nr[1] = -nr[1];
                    nr[2] = -nr[2];
                }
                Triangulator.vectorAdd(nr, normal, normal);
            }
            pq[0] = pr[0];
            pq[1] = pr[1];
            pq[2] = pr[2];
            ind1 = ind2;
            ind2 = this.fetchNextData(ind1);
            i2 = this.fetchData(ind2);
        }

        d = Triangulator.lengthL2(normal);
        if (!(d <= Triangulator.ZERO)) {
            Triangulator.divScalar(d, normal);
        } else {
            normal[0] = normal[1] = 0.;
            normal[2] = 1.;
        }
    }

    private projectPoints(loop: number, n3: number[]): void {
        const n1: number[] = [0, 0, 0];
        const n2: number[] = [0, 0, 0];
        if (Math.abs(n3[0]) > 0.1 || Math.abs(n3[1]) > 0.1) {
            n1[0] = -n3[1];
            n1[1] = n3[0];
            n1[2] = 0.;
        } else {
            n1[0] = n3[2];
            n1[2] = -n3[0];
            n1[1] = 0.;
        }
        let d = Triangulator.lengthL2(n1);
        Triangulator.divScalar(d, n1);
        Triangulator.vectorProduct(n1, n3, n2);
        d = Triangulator.lengthL2(n2);
        Triangulator.divScalar(d, n2);

        this.initPoints(20);
        const ind = this.loops[loop];
        let ind1 = ind;
        do {
            const vertex = this.vertices[this.fetchData(ind1)];
            this.updateIndex(ind1, this.storePoint(Triangulator.transform(n1, vertex), Triangulator.transform(n2, vertex)));
            ind1 = this.fetchNextData(ind1);
        } while (ind1 !== ind);
    }

    // From Clean class
    private cleanPolyhedralFace(loop: number): void {
        this.pointsUnsorted = [];
        for (let i = 0; i < this.numPoints; i++) {
            this.pointsUnsorted.push([this.points[i][0], this.points[i][1]]);
        }

        this.sortPoints(this.points, this.numPoints);
        let i = 0;
        for (let j = 1; j < this.numPoints; j++) {
            if (this.comparePoints(this.points[i], this.points[j]) !== 0) {
                this.points[++i] = this.points[j];
            }
        }
        const numSorted = i + 1;
        const ind1 = this.loops[loop];
        let ind2 = this.fetchNextData(ind1);
        let index = this.fetchData(ind2);
        while (ind2 !== ind1) {
            this.updateIndex(ind2, this.findPointIndex(this.points, numSorted, this.pointsUnsorted[index]));
            ind2 = this.fetchNextData(ind2);
            index = this.fetchData(ind2);
        }
        this.updateIndex(ind2, this.findPointIndex(this.points, numSorted, this.pointsUnsorted[index]));

        this.numPoints = numSorted;
    }

    private sortPoints(points: number[][], numPoints: number): void {
        for (let i = 0; i < numPoints; i++) {
            for (let j = i + 1; j < numPoints; j++) {
                if (this.comparePoints(points[i], points[j]) > 0) {
                    const x = points[i][0];
                    const y = points[i][1];
                    points[i][0] = points[j][0];
                    points[i][1] = points[j][1];
                    points[j][0] = x;
                    points[j][1] = y;
                }
            }
        }
    }

    private findPointIndex(sorted: number[][], numPoints: number, point: number[]): number {
        for (let i = 0; i < numPoints; i++) {
            if (point[0] === sorted[i][0] && point[1] === sorted[i][1]) {
                return i;
            }
        }
        return -1;
    }

    private comparePoints(a: number[], b: number[]): number {
        if (a[0] < b[0]) {
            return -1;
        } else if (a[0] > b[0]) {
            return 1;
        } else if (a[1] < b[1]) {
            return -1;
        } else if (a[1] > b[1]) {
            return 1;
        } else {
            return 0;
        }
    }

    // From Orientation class
    private polygonArea(ind: number): number {
        const hook = 0;
        let ind1 = ind;
        let i1 = this.fetchData(ind1);
        let ind2 = this.fetchNextData(ind1);
        let i2 = this.fetchData(ind2);
        let area = this.stableDet2D(hook, i1, i2);

        ind1 = ind2;
        i1 = i2;
        while (ind1 !== ind) {
            ind2 = this.fetchNextData(ind1);
            i2 = this.fetchData(ind2);
            area += this.stableDet2D(hook, i1, i2);
            ind1 = ind2;
            i1 = i2;
        }

        return area;
    }

    private determineOrientation(ind: number): void {
        if (this.polygonArea(ind) < 0.0) {
            this.swapLinks(ind);
            this.ccwLoop = false;
        }
    }

    private classifyAngles(ind: number): void {
        let ind1 = ind;
        let i1 = this.fetchData(ind1);
        const ind0 = this.fetchPrevData(ind1);
        let i0 = this.fetchData(ind0);
        do {
            const ind2 = this.fetchNextData(ind1);
            const i2 = this.fetchData(ind2);
            this.setAngle(ind1, this.isConvexAngle(i0, i1, i2, ind1));
            i0 = i1;
            i1 = i2;
            ind1 = ind2;
        } while (ind1 !== ind);
    }

    private classifyEars(ind: number): void {
        const ind0 = [0];
        const ind2 = [0];
        const ratio = [0.];
        this.initHeap();
        let ind1 = ind;
        do {
            if (this.getAngle(ind1) > 0 && this.isEar(ind1, ind0, ind2, ratio)) {
                this.dumpOnHeap(ratio[0], ind1, ind0[0], ind2[0]);
            }
            ind1 = this.fetchNextData(ind1);
        } while (ind1 !== ind);
    }

    private isEar(ind2: number, ind1: number[], ind3: number[], ratio: number[]): boolean {
        const i2 = this.fetchData(ind2);
        ind3[0] = this.fetchNextData(ind2);
        const i3 = this.fetchData(ind3[0]);
        const ind4 = this.fetchNextData(ind3[0]);
        const i4 = this.fetchData(ind4);
        ind1[0] = this.fetchPrevData(ind2);
        const i1 = this.fetchData(ind1[0]);
        const ind0 = this.fetchPrevData(ind1[0]);
        const i0 = this.fetchData(ind0);

        if (i1 === i3 || i1 === i2 || i2 === i3 || this.getAngle(ind2) === 2) {
            ratio[0] = 0.0;
            return true;
        }

        if (i0 === i3) {
            if (this.getAngle(ind0) < 0 || this.getAngle(ind3[0]) < 0) {
                ratio[0] = 0.0;
                return true;
            } else {
                return false;
            }
        }

        if (i1 === i4) {
            if (this.getAngle(ind1[0]) < 0 || this.getAngle(ind4) < 0) {
                ratio[0] = 0.0;
                return true;
            } else {
                return false;
            }
        }

        if (!this.isInCone(i0, i1, i2, i3, this.getAngle(ind1[0]) > 0)) {
            return false;
        }
        if (this.isInCone(i2, i3, i4, i1, this.getAngle(ind3[0]) > 0)) {
            const box = new Triangulator.BoundingBox(this.points, i1, i3);
            if (!this.noHashIntersectionExists(i2, ind2, i3, i1, box)) {
                ratio[0] = 1.0;
                return true;
            }
        }

        return false;
    }

    private clipEar(done: boolean[]): boolean {
        const index1 = [0];
        const index3 = [0];
        const ind2 = [0];
        let ind1: number;
        let ind3: number;
        do {
            if (!this.deleteFromHeap(ind2, index1, index3)) {
                return false;
            }
            ind1 = this.fetchPrevData(ind2[0]);
            ind3 = this.fetchNextData(ind2[0]);
        } while (index1[0] !== ind1 || index3[0] !== ind3);

        const i1 = this.fetchData(ind1);
        const i3 = this.fetchData(ind3);
        this.deleteLinks(ind2[0]);
        this.storeTriangle(ind1, ind2[0], ind3);

        let ind0 = this.fetchPrevData(ind1);
        const i0 = this.fetchData(ind0);
        if (ind0 === ind3) {
            done[0] = true;
            return true;
        }

        const angle1 = this.isConvexAngle(i0, i1, i3, ind1);
        let ind4 = this.fetchNextData(ind3);
        const i4 = this.fetchData(ind4);
        const angle3 = this.isConvexAngle(i1, i3, i4, ind3);
        if (i1 !== i3) {
            if (angle1 >= 0 && this.getAngle(ind1) < 0) {
                this.deleteReflexVertex(ind1);
            }
            if (angle3 >= 0 && this.getAngle(ind3) < 0) {
                this.deleteReflexVertex(ind3);
            }
        } else if (angle1 >= 0 && this.getAngle(ind1) < 0) {
            this.deleteReflexVertex(ind1);
        } else if (angle3 >= 0 && this.getAngle(ind3) < 0) {
            this.deleteReflexVertex(ind3);
        }

        this.setAngle(ind1, angle1);
        this.setAngle(ind3, angle3);

        const ratio = [0.];
        const index0 = [0];
        const index2 = [0];
        if (angle1 > 0 && this.isEar(ind1, index0, index2, ratio)) {
            this.insertIntoHeap(ratio[0], ind1, index0[0], index2[0]);
        }

        const index4 = [0];
        if (angle3 > 0 && this.isEar(ind3, index2, index4, ratio)) {
            this.insertIntoHeap(ratio[0], ind3, index2[0], index4[0]);
        }

        ind0 = this.fetchPrevData(ind1);
        ind4 = this.fetchNextData(ind3);
        if (ind0 === ind4) {
            this.storeTriangle(ind1, ind3, ind4);
            done[0] = true;
        } else {
            done[0] = false;
        }

        return true;
    }

    // from NoHash class
    private insertAfterVertex(vertexIndex: number): void {
        const node = new Triangulator.PointNode();
        node.pnt = vertexIndex;
        node.next = this.reflexVertices;
        this.vertexList.push(node);
        this.reflexVertices = this.vertexList.length - 1;
        ++this.numReflex;
    }

    private deleteFromList(i: number): void {
        if (this.numReflex === 0) {
            return;
        }
        let indPnt = this.reflexVertices;
        let indVtx = this.vertexList[indPnt].pnt;

        if (indVtx === i) {
            this.reflexVertices = this.vertexList[indPnt].next;
            --this.numReflex;
        } else {
            let indPnt1 = this.vertexList[indPnt].next;
            while (indPnt1 !== -1) {
                indVtx = this.vertexList[indPnt1].pnt;
                if (indVtx === i) {
                    this.vertexList[indPnt].next = this.vertexList[indPnt1].next;
                    indPnt1 = -1;
                    --this.numReflex;
                } else {
                    indPnt = indPnt1;
                    indPnt1 = this.vertexList[indPnt].next;
                }
            }
        }
    }

    private prepareNoHashEdges(currLoopMin: number, currLoopMax: number): void {
        this.loopMin = currLoopMin;
        this.loopMax = currLoopMax;
    }

    private prepareNoHashPoints(currLoopMin: number): void {
        this.vertexList = [];
        this.reflexVertices = -1;

        const ind = this.loops[currLoopMin];
        let ind1 = ind;
        this.numReflex = 0;

        do {
            if (this.getAngle(ind1) < 0) {
                this.insertAfterVertex(ind1);
            }
            ind1 = this.fetchNextData(ind1);
        } while (ind1 !== ind);
    }

    private noHashIntersectionExists(i1: number, ind1: number, i2: number, i3: number, box: Triangulator.BoundingBox): boolean {
        if (this.numReflex <= 0) {
            return false;
        }

        if (i1 < box.imin) {
            box.imin = i1;
        } else if (i1 > box.imax) {
            box.imax = i1;
        }
        const y = this.points[i1][1];
        if (y < box.ymin) {
            box.ymin = y;
        } else if (y > box.ymax) {
            box.ymax = y;
        }

        let indPoint = this.reflexVertices;
        const type = [0];
        do {
            const indVertex = this.vertexList[indPoint].pnt;
            const i4 = this.fetchData(indVertex);

            if (box.isInBoundingBox(this.points[i4], i4)) {
                const ind5 = this.fetchNextData(indVertex);
                if (indVertex !== ind1 && indVertex !== ind5) {
                    if (i4 === i1) {
                        if (this.handleDegeneracies(i1, ind1, i2, i3, i4, indVertex)) {
                            return true;
                        }
                    } else if (i4 !== i2 && i4 !== i3) {
                        if (this.isVertexInTriangle(i1, i2, i3, i4, type)) {
                            return true;
                        }
                    }
                }
            }
            indPoint = this.vertexList[indPoint].next;
        } while (indPoint !== -1);

        return false;
    }

    private deleteReflexVertex(ind: number): void {
        this.deleteFromList(ind);
    }

    private noHashEdgeIntersectionExists(box: Triangulator.BoundingBox): boolean {
        for (let i = this.loopMin; i < this.loopMax; i++) {
            const ind = this.loops[i];
            let ind2 = ind;
            let i3 = this.fetchData(ind2);
            do {
                ind2 = this.fetchNextData(ind2);
                const i4 = this.fetchData(ind2);
                const box1 = new Triangulator.BoundingBox(this.points, i3, i4);
                if (box.overlaps(box1)) {
                    if (this.segmentsIntersect(box.imin, box.imax, box1.imin, box1.imax)) {
                        return true;
                    }
                }
                i3 = i4;
            } while (ind2 !== ind);
        }
        return false;
    }

    // From Degenerate class
    private handleDegeneracies(i1: number, ind1: number, i2: number, i3: number, i4: number, ind4: number): boolean {
        for (let side = 0; side < 2; side++) {
            const ind5 = side === 0 ? this.fetchPrevData(ind4) : this.fetchNextData(ind4);
            const i5 = this.fetchData(ind5);
            if (i5 !== i2 && i5 !== i3) {
                const type = [0];
                let flag = this.isVertexInTriangle(i1, i2, i3, i5, type);
                if (flag && type[0] === 0) {
                    return true;
                }
                if (i2 <= i3) {
                    if (i4 <= i5) {
                        flag = this.segmentsIntersect(i2, i3, i4, i5);
                    } else {
                        flag = this.segmentsIntersect(i2, i3, i5, i4);
                    }
                } else if (i4 <= i5) {
                    flag = this.segmentsIntersect(i3, i2, i4, i5);
                } else {
                    flag = this.segmentsIntersect(i3, i2, i5, i4);
                }
                if (flag) {
                    return true;
                }
            }
        }

        const i0 = i1;
        const ind0 = ind1;
        let area1 = 0.;
        ind1 = this.fetchNextData(ind1);
        i1 = this.fetchData(ind1);
        while (ind1 !== ind4) {
            const ind2 = this.fetchNextData(ind1);
            i2 = this.fetchData(ind2);
            area1 += this.stableDet2D(i0, i1, i2);
            ind1 = ind2;
            i1 = i2;
        }

        let area2 = 0.;
        ind1 = this.fetchPrevData(ind0);
        i1 = this.fetchData(ind1);
        while (ind1 !== ind4) {
            const ind2 = this.fetchPrevData(ind1);
            i2 = this.fetchData(ind2);
            area2 += this.stableDet2D(i0, i1, i2);
            ind1 = ind2;
            i1 = i2;
        }

        if (area1 <= Triangulator.ZERO && area2 <= Triangulator.ZERO) {
            return false;
        } else if (!(area1 <= -Triangulator.ZERO) && !(area2 <= -Triangulator.ZERO)) {
            return false;
        } else {
            return true;
        }
    }

    // From Desperate class
    private desperate(ind: number, i: number, splitted: boolean[]): boolean {
        const i1 = [0];
        const i2 = [0];
        const i3 = [0];
        const i4 = [0];
        const ind1 = [0];
        const ind2 = [0];
        const ind3 = [0];
        const ind4 = [0];

        splitted[0] = false;
        if (this.existsCrossOver(ind, ind1, i1, ind2, i2, ind3, i3, ind4, i4)) {
            this.handleCrossOver(ind1[0], ind2[0], ind3[0], ind4[0]);
            return false;
        }

        this.prepareNoHashEdges(i, i + 1);
        if (this.existsSplit(ind, ind1, i1, ind2, i2)) {
            this.handleSplit(ind1[0], i1[0], ind2[0], i2[0]);
            splitted[0] = true;
            return false;
        }

        return true;
    }

    private existsCrossOver(ind: number, ind1: number[], i1: number[], ind2: number[], i2: number[], ind3: number[], i3: number[], ind4: number[],
                            i4: number[]): boolean {
        ind1[0] = ind;
        i1[0] = this.fetchData(ind1[0]);
        ind2[0] = this.fetchNextData(ind1[0]);
        i2[0] = this.fetchData(ind2[0]);
        ind3[0] = this.fetchNextData(ind2[0]);
        i3[0] = this.fetchData(ind3[0]);
        ind4[0] = this.fetchNextData(ind3[0]);
        i4[0] = this.fetchData(ind4[0]);
        do {
            const box1 = new Triangulator.BoundingBox(this.points, i1[0], i2[0]);
            const box2 = new Triangulator.BoundingBox(this.points, i3[0], i4[0]);
            if (box1.overlaps(box2)) {
                if (this.segmentsIntersect(box1.imin, box1.imax, box2.imin, box2.imax)) {
                    return true;
                }
            }
            ind1[0] = ind2[0];
            i1[0] = i2[0];
            ind2[0] = ind3[0];
            i2[0] = i3[0];
            ind3[0] = ind4[0];
            i3[0] = i4[0];
            ind4[0] = this.fetchNextData(ind3[0]);
            i4[0] = this.fetchData(ind4[0]);
        } while (ind1[0] !== ind);

        return false;
    }

    private handleCrossOver(ind1: number, ind2: number, ind3: number, ind4: number): void {
        // The first diagonal, unless the second end is the more convex one
        if (this.getAngle(ind1) <= this.getAngle(ind4)) {
            this.deleteLinks(ind2);
            this.storeTriangle(ind1, ind2, ind3);
            this.setAngle(ind3, 1);
            this.insertIntoHeap(0.0, ind3, ind1, ind4);
        } else {
            this.deleteLinks(ind3);
            this.storeTriangle(ind2, ind3, ind4);
            this.setAngle(ind2, 1);
            this.insertIntoHeap(0.0, ind2, ind1, ind4);
        }
    }

    private letsHope(ind: number): void {
        let ind1 = ind;
        do {
            if (this.getAngle(ind1) > 0) {
                this.insertIntoHeap(0.0, ind1, this.fetchPrevData(ind1), this.fetchNextData(ind1));
                return;
            }
            ind1 = this.fetchNextData(ind1);
        } while (ind1 !== ind);

        this.setAngle(ind, 1);
        this.insertIntoHeap(0.0, ind, this.fetchPrevData(ind), this.fetchNextData(ind));
    }

    private existsSplit(ind: number, ind1: number[], i1: number[], ind2: number[], i2: number[]): boolean {
        if (this.numPoints > this.maxNumDist) {
            this.maxNumDist = this.numPoints;
            this.distances = [];
            for (let k = 0; k < this.maxNumDist; k++) {
                this.distances.push(new Triangulator.Distance());
            }
        }
        ind1[0] = ind;
        i1[0] = this.fetchData(ind1[0]);
        let ind4 = this.fetchNextData(ind1[0]);
        let i4 = this.fetchData(ind4);
        let ind5 = this.fetchNextData(ind4);
        let i5 = this.fetchData(ind5);
        const ind3 = this.fetchPrevData(ind1[0]);
        let i3 = this.fetchData(ind3);
        if (this.foundSplit(ind5, i5, ind3, ind1[0], i1[0], i3, i4, ind2, i2)) {
            return true;
        }
        i3 = i1[0];
        ind1[0] = ind4;
        i1[0] = i4;
        ind4 = ind5;
        i4 = i5;
        ind5 = this.fetchNextData(ind4);
        i5 = this.fetchData(ind5);
        while (ind5 !== ind) {
            if (this.foundSplit(ind5, i5, ind, ind1[0], i1[0], i3, i4, ind2, i2)) {
                return true;
            }
            i3 = i1[0];
            ind1[0] = ind4;
            i1[0] = i4;
            ind4 = ind5;
            i4 = i5;
            ind5 = this.fetchNextData(ind4);
            i5 = this.fetchData(ind5);
        }

        return false;
    }

    private windingNumber(ind: number, p: ArrayLike<number>): number {
        let i1 = this.fetchData(ind);
        let ind2 = this.fetchNextData(ind);
        let i2 = this.fetchData(ind2);
        let angle = this.angle(p, this.points[i1], this.points[i2]);
        while (ind2 !== ind) {
            i1 = i2;
            ind2 = this.fetchNextData(ind2);
            i2 = this.fetchData(ind2);
            angle += this.angle(p, this.points[i1], this.points[i2]);
        }

        angle += Math.PI;
        return Math.floor(angle / (Math.PI * 2.0));
    }

    private foundSplit(ind5: number, i5: number, ind: number, ind1: number, i1: number, i3: number, i4: number, ind2: number[], i2: number[]): boolean {
        let numDist = 0;
        do {
            this.distances[numDist].dist = this.baseLength(this.points[i1], this.points[i5]);
            this.distances[numDist].ind = ind5;
            ++numDist;
            ind5 = this.fetchNextData(ind5);
            i5 = this.fetchData(ind5);
        } while (ind5 !== ind);

        this.sortDistance(this.distances, numDist);

        for (let j = 0; j < numDist; j++) {
            ind2[0] = this.distances[j].ind;
            i2[0] = this.fetchData(ind2[0]);
            if (i1 !== i2[0]) {
                const ind6 = this.fetchPrevData(ind2[0]);
                const i6 = this.fetchData(ind6);
                const ind7 = this.fetchNextData(ind2[0]);
                const i7 = this.fetchData(ind7);
                if (this.isInCone(i6, i2[0], i7, i1, this.getAngle(ind2[0]) > 0)) {
                    if (this.isInCone(i3, i1, i4, i2[0], this.getAngle(ind1) > 0)) {
                        const box = new Triangulator.BoundingBox(this.points, i1, i2[0]);
                        if (!this.noHashEdgeIntersectionExists(box)) {
                            const center = Triangulator.midpoint(this.points[i1], this.points[i2[0]]);
                            if (this.windingNumber(ind, center) === 1) {
                                return true;
                            }
                        }
                    }
                }
            }
        }

        return false;
    }

    private handleSplit(ind1: number, i1: number, ind3: number, i3: number): void {
        const ind2 = this.makeNode(i1);
        this.insertAfter(ind1, ind2);
        this.list[ind2].vcntIndex = this.list[ind1].vcntIndex;

        const ind4 = this.makeNode(i3);
        this.insertAfter(ind3, ind4);
        this.list[ind4].vcntIndex = this.list[ind3].vcntIndex;

        this.splitSplice(ind1, ind2, ind3, ind4);

        this.storeChain(ind1);
        this.storeChain(ind3);

        this.setAngle(ind1, this.angleAround(ind1, i1));
        this.setAngle(ind2, this.angleAround(ind2, i1));
        this.setAngle(ind3, this.angleAround(ind3, i3));
        this.setAngle(ind4, this.angleAround(ind4, i3));
    }

    /** The convexity of the angle at the node ind, whose point is i, between its neighbours. */
    private angleAround(ind: number, i: number): number {
        const nxt = this.fetchData(this.fetchNextData(ind));
        const prv = this.fetchData(this.fetchPrevData(ind));
        return this.isConvexAngle(prv, i, nxt, ind);
    }

    // From Heap class
    private initHeap(): void {
        this.heap = [];
        this.numHeap = 0;
        this.numZero = 0;
    }

    private storeHeapData(index: number, ratio: number, ind: number, prev: number, next: number): void {
        const node = new Triangulator.HeapNode();
        node.ratio = ratio;
        node.index = ind;
        node.prev = prev;
        node.next = next;
        this.heap[index] = node;
    }

    private dumpOnHeap(ratio: number, ind: number, prev: number, next: number): void {
        let index: number;
        if (ratio === 0.0) {
            if (this.numZero < this.numHeap) {
                if (this.heap[this.numHeap] === undefined) {
                    this.storeHeapData(this.numHeap, this.heap[this.numZero].ratio, this.heap[this.numZero].index,
                        this.heap[this.numZero].prev, this.heap[this.numZero].next);
                } else {
                    this.heap[this.numHeap].copy(this.heap[this.numZero]);
                }
            }
            index = this.numZero;
            ++this.numZero;
        } else {
            index = this.numHeap;
        }

        this.storeHeapData(index, ratio, ind, prev, next);
        ++this.numHeap;
    }

    private insertIntoHeap(ratio: number, ind: number, prev: number, next: number): void {
        this.dumpOnHeap(ratio, ind, prev, next);
    }

    private deleteFromHeap(ind: number[], prev: number[], next: number[]): boolean {
        if (this.numZero > 0) {
            --this.numZero;
            --this.numHeap;
            ind[0] = this.heap[this.numZero].index;
            prev[0] = this.heap[this.numZero].prev;
            next[0] = this.heap[this.numZero].next;
            if (this.numZero < this.numHeap) {
                this.heap[this.numZero].copy(this.heap[this.numHeap]);
            }
            return true;
        } else {
            if (this.numHeap <= 0) {
                this.numHeap = 0;
                return false;
            }
            --this.numHeap;
            ind[0] = this.heap[this.numHeap].index;
            prev[0] = this.heap[this.numHeap].prev;
            next[0] = this.heap[this.numHeap].next;
            return true;
        }
    }

    // From Bridge class
    private sortDistance(distances: Triangulator.Distance[], numPts: number): void {
        const swap = new Triangulator.Distance();
        for (let i = 0; i < numPts; i++) {
            for (let j = i + 1; j < numPts; j++) {
                if (this.compareDistances(distances[i], distances[j]) > 0) {
                    swap.copy(distances[i]);
                    distances[i].copy(distances[j]);
                    distances[j].copy(swap);
                }
            }
        }
    }

    private compareDistances(a: Triangulator.Distance, b: Triangulator.Distance): number {
        if (a.dist < b.dist) {
            return -1;
        } else if (a.dist > b.dist) {
            return 1;
        } else {
            return 0;
        }
    }
}

namespace Triangulator {
    // ListNode class
    export class ListNode {
        public index: number;
        public prev = -1;
        public next = -1;
        public convex = 0;
        public vcntIndex = -1;

        public constructor(ind: number) {
            this.index = ind;
        }
    }

    // Triangle class
    export class Triangle {
        public v1: number;
        public v2: number;
        public v3: number;

        public constructor(a: number, b: number, c: number) {
            this.v1 = a;
            this.v2 = b;
            this.v3 = c;
        }
    }

    // BoundingBox class (from BBox class)
    export class BoundingBox {
        public imin: number;
        public imax: number;
        public ymin: number;
        public ymax: number;

        public constructor(points: number[][], i: number, j: number) {
            this.imin = Math.min(i, j);
            this.imax = Math.max(i, j);
            this.ymin = Math.min(points[this.imin][1], points[this.imax][1]);
            this.ymax = Math.max(points[this.imin][1], points[this.imax][1]);
        }

        public isInBoundingBox(point: number[], i: number): boolean {
            // Java3D's form (J3U:BBox.pntInBBox: early returns on < and >): a NaN is not outside
            return !(this.imax < i) && !(this.imin > i) && !(this.ymax < point[1]) && !(this.ymin > point[1]);
        }

        public overlaps(box: BoundingBox): boolean {
            // Java3D's form (J3U:BBox.BBoxOverlap): a NaN is not outside
            return !(this.imax < box.imin) && !(this.imin > box.imax) && !(this.ymax < box.ymin) && !(this.ymin > box.ymax);
        }
    }

    // HeapNode class
    export class HeapNode {
        public index = 0;
        public prev = 0;
        public next = 0;
        public ratio = 0.;

        public copy(hNode: HeapNode): void {
            this.index = hNode.index;
            this.prev = hNode.prev;
            this.next = hNode.next;
            this.ratio = hNode.ratio;
        }
    }

    // Distance class
    export class Distance {
        public ind = 0;
        public dist = 0.;

        public copy(d: Distance): void {
            this.ind = d.ind;
            this.dist = d.dist;
        }
    }

    // PointNode class (from PntNode class)
    export class PointNode {
        public pnt = 0;
        public next = 0;
    }
}
