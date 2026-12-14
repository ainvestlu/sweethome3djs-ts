/*
 * Copyright (c) 1996, 2021, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.geom.AffineTransform: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A 2D affine transform: the matrix [m00 m01 m02; m10 m11 m12] with a state, which of its terms are not the identity's, that picks the
 * shortest arithmetic for each operation. The arithmetic is Java's, term by term, so that every double agrees bit for bit.
 */
class AffineTransform {
    public static readonly __class: string = "java.awt.geom.AffineTransform";

    public static readonly __interfaces: string[] = ["java.lang.Cloneable", "java.io.Serializable"];

    /** The state of a transform: which of translation, scale and shear the matrix applies. */
    private static readonly APPLY_IDENTITY: number = 0;
    private static readonly APPLY_TRANSLATE: number = 1;
    private static readonly APPLY_SCALE: number = 2;
    private static readonly APPLY_SHEAR: number = 4;
    private static readonly HI_SHIFT: number = 3;

    /** The state a quarter turn gives, by the state before it. */
    private static readonly ROT90_CONVERSION: number[] = [
        AffineTransform.APPLY_SHEAR,
        AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE,
        AffineTransform.APPLY_SHEAR,
        AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE,
        AffineTransform.APPLY_SCALE,
        AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE,
        AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE,
        AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE
    ];

    private m00: number;

    private m10: number;

    private m01: number;

    private m11: number;

    private m02: number;

    private m12: number;

    private state: number;

    /** Creates the identity, a copy of a transform, or the transform of the given matrix (the columns of m00, m10 then m01, m11 then m02, m12). */
    public constructor(...args: [] | [AffineTransform] | [number, number, number, number, number, number]) {
        if (args.length === 0) {
            this.m00 = this.m11 = 1.0;
            this.m10 = this.m01 = this.m02 = this.m12 = 0.0;
            this.state = AffineTransform.APPLY_IDENTITY;
        } else if (args.length === 1) {
            const transform = args[0];
            this.m00 = transform.m00;
            this.m10 = transform.m10;
            this.m01 = transform.m01;
            this.m11 = transform.m11;
            this.m02 = transform.m02;
            this.m12 = transform.m12;
            this.state = transform.state;
        } else {
            this.m00 = args[0];
            this.m10 = args[1];
            this.m01 = args[2];
            this.m11 = args[3];
            this.m02 = args[4];
            this.m12 = args[5];
            this.state = AffineTransform.APPLY_IDENTITY;
            this.updateState();
        }
    }

    /** Returns the translation by (tx, ty). */
    public static getTranslateInstance(tx: number, ty: number): AffineTransform {
        const transform = new AffineTransform();
        transform.setToTranslation(tx, ty);
        return transform;
    }

    /** Returns the rotation by <code>theta</code> radians, about the origin or about the anchor point. */
    public static getRotateInstance(...args: [number] | [number, number, number]): AffineTransform {
        const transform = new AffineTransform();
        transform.setToRotation(...args);
        return transform;
    }

    /** Returns the scale by (sx, sy). */
    public static getScaleInstance(sx: number, sy: number): AffineTransform {
        const transform = new AffineTransform();
        transform.setToScale(sx, sy);
        return transform;
    }

    /** Works out the state from the matrix. */
    private updateState(): void {
        if (this.m01 === 0.0 && this.m10 === 0.0) {
            if (this.m00 === 1.0 && this.m11 === 1.0) {
                if (this.m02 === 0.0 && this.m12 === 0.0) {
                    this.state = AffineTransform.APPLY_IDENTITY;
                } else {
                    this.state = AffineTransform.APPLY_TRANSLATE;
                }
            } else {
                this.state = this.m02 === 0.0 && this.m12 === 0.0 ? AffineTransform.APPLY_SCALE : AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE;
            }
        } else {
            if (this.m00 === 0.0 && this.m11 === 0.0) {
                this.state = this.m02 === 0.0 && this.m12 === 0.0 ? AffineTransform.APPLY_SHEAR : AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE;
            } else {
                this.state = this.m02 === 0.0 && this.m12 === 0.0 ? AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE : AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE;
            }
        }
    }

    /** Returns the X coordinate scale element (m00). */
    public getScaleX(): number {
        return this.m00;
    }

    /** Returns the Y coordinate scale element (m11). */
    public getScaleY(): number {
        return this.m11;
    }

    /** Returns the X coordinate shear element (m01). */
    public getShearX(): number {
        return this.m01;
    }

    /** Returns the Y coordinate shear element (m10). */
    public getShearY(): number {
        return this.m10;
    }

    /** Returns the X coordinate of the translation element (m02). */
    public getTranslateX(): number {
        return this.m02;
    }

    /** Returns the Y coordinate of the translation element (m12). */
    public getTranslateY(): number {
        return this.m12;
    }

    /** Concatenates a translation by (tx, ty) to this transform. */
    public translate(tx: number, ty: number): void {
        switch (this.state) {
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
            this.m02 = tx * this.m00 + ty * this.m01 + this.m02;
            this.m12 = tx * this.m10 + ty * this.m11 + this.m12;
            if (this.m02 === 0.0 && this.m12 === 0.0) {
                this.state = AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE;
            }
            return;
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE:
            this.m02 = tx * this.m00 + ty * this.m01;
            this.m12 = tx * this.m10 + ty * this.m11;
            if (this.m02 !== 0.0 || this.m12 !== 0.0) {
                this.state = AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE;
            }
            return;
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE:
            this.m02 = ty * this.m01 + this.m02;
            this.m12 = tx * this.m10 + this.m12;
            if (this.m02 === 0.0 && this.m12 === 0.0) {
                this.state = AffineTransform.APPLY_SHEAR;
            }
            return;
        case AffineTransform.APPLY_SHEAR:
            this.m02 = ty * this.m01;
            this.m12 = tx * this.m10;
            if (this.m02 !== 0.0 || this.m12 !== 0.0) {
                this.state = AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE;
            }
            return;
        case AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
            this.m02 = tx * this.m00 + this.m02;
            this.m12 = ty * this.m11 + this.m12;
            if (this.m02 === 0.0 && this.m12 === 0.0) {
                this.state = AffineTransform.APPLY_SCALE;
            }
            return;
        case AffineTransform.APPLY_SCALE:
            this.m02 = tx * this.m00;
            this.m12 = ty * this.m11;
            if (this.m02 !== 0.0 || this.m12 !== 0.0) {
                this.state = AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE;
            }
            return;
        case AffineTransform.APPLY_TRANSLATE:
            this.m02 = tx + this.m02;
            this.m12 = ty + this.m12;
            if (this.m02 === 0.0 && this.m12 === 0.0) {
                this.state = AffineTransform.APPLY_IDENTITY;
            }
            return;
        case AffineTransform.APPLY_IDENTITY:
            this.m02 = tx;
            this.m12 = ty;
            if (tx !== 0.0 || ty !== 0.0) {
                this.state = AffineTransform.APPLY_TRANSLATE;
            }
            return;
        }
    }

    private rotate90(): void {
        let m0 = this.m00;
        this.m00 = this.m01;
        this.m01 = -m0;
        m0 = this.m10;
        this.m10 = this.m11;
        this.m11 = -m0;
        let state = AffineTransform.ROT90_CONVERSION[this.state];
        if ((state & (AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE)) === AffineTransform.APPLY_SCALE && this.m00 === 1.0 && this.m11 === 1.0) {
            state -= AffineTransform.APPLY_SCALE;
        }
        this.state = state;
    }

    private rotate180(): void {
        this.m00 = -this.m00;
        this.m11 = -this.m11;
        const state = this.state;
        if ((state & AffineTransform.APPLY_SHEAR) !== 0) {
            this.m01 = -this.m01;
            this.m10 = -this.m10;
        } else if (this.m00 === 1.0 && this.m11 === 1.0) {
            this.state = state & ~AffineTransform.APPLY_SCALE;
        } else {
            this.state = state | AffineTransform.APPLY_SCALE;
        }
    }

    private rotate270(): void {
        let m0 = this.m00;
        this.m00 = -this.m01;
        this.m01 = m0;
        m0 = this.m10;
        this.m10 = -this.m11;
        this.m11 = m0;
        let state = AffineTransform.ROT90_CONVERSION[this.state];
        if ((state & (AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE)) === AffineTransform.APPLY_SCALE && this.m00 === 1.0 && this.m11 === 1.0) {
            state -= AffineTransform.APPLY_SCALE;
        }
        this.state = state;
    }

    /** Concatenates a rotation by <code>theta</code> radians, about the origin or about the anchor point, to this transform. */
    public rotate(...args: [number] | [number, number, number]): void {
        if (args.length === 3) {
            this.translate(args[1], args[2]);
            this.rotate(args[0]);
            this.translate(-args[1], -args[2]);
            return;
        }
        const theta = args[0];
        const sin = Math.sin(theta);
        if (sin === 1.0) {
            this.rotate90();
        } else if (sin === -1.0) {
            this.rotate270();
        } else {
            const cos = Math.cos(theta);
            if (cos === -1.0) {
                this.rotate180();
            } else if (cos !== 1.0) {
                let m0 = this.m00;
                let m1 = this.m01;
                this.m00 = cos * m0 + sin * m1;
                this.m01 = -sin * m0 + cos * m1;
                m0 = this.m10;
                m1 = this.m11;
                this.m10 = cos * m0 + sin * m1;
                this.m11 = -sin * m0 + cos * m1;
                this.updateState();
            }
        }
    }

    /** Concatenates a scale by (sx, sy) to this transform. */
    public scale(sx: number, sy: number): void {
        let state = this.state;
        switch (state) {
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE:
            this.m00 *= sx;
            this.m11 *= sy;
            // falls through
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE:
        case AffineTransform.APPLY_SHEAR:
            this.m01 *= sy;
            this.m10 *= sx;
            if (this.m01 === 0 && this.m10 === 0) {
                state &= AffineTransform.APPLY_TRANSLATE;
                if (this.m00 === 1.0 && this.m11 === 1.0) {
                } else {
                    state |= AffineTransform.APPLY_SCALE;
                }
                this.state = state;
            }
            return;
        case AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case AffineTransform.APPLY_SCALE:
            this.m00 *= sx;
            this.m11 *= sy;
            if (this.m00 === 1.0 && this.m11 === 1.0) {
                this.state = state &= AffineTransform.APPLY_TRANSLATE;
            } else {
            }
            return;
        case AffineTransform.APPLY_TRANSLATE:
        case AffineTransform.APPLY_IDENTITY:
            this.m00 = sx;
            this.m11 = sy;
            if (sx !== 1.0 || sy !== 1.0) {
                this.state = state | AffineTransform.APPLY_SCALE;
            }
            return;
        }
    }

    /** Concatenates a shear by (shx, shy) to this transform. */
    public shear(shx: number, shy: number): void {
        const state = this.state;
        switch (state) {
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE: {
            let m0 = this.m00;
            let m1 = this.m01;
            this.m00 = m0 + m1 * shy;
            this.m01 = m0 * shx + m1;
            m0 = this.m10;
            m1 = this.m11;
            this.m10 = m0 + m1 * shy;
            this.m11 = m0 * shx + m1;
            this.updateState();
            return;
        }
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE:
        case AffineTransform.APPLY_SHEAR:
            this.m00 = this.m01 * shy;
            this.m11 = this.m10 * shx;
            if (this.m00 !== 0.0 || this.m11 !== 0.0) {
                this.state = state | AffineTransform.APPLY_SCALE;
            }
            return;
        case AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case AffineTransform.APPLY_SCALE:
            this.m01 = this.m00 * shx;
            this.m10 = this.m11 * shy;
            if (this.m01 !== 0.0 || this.m10 !== 0.0) {
                this.state = state | AffineTransform.APPLY_SHEAR;
            }
            return;
        case AffineTransform.APPLY_TRANSLATE:
        case AffineTransform.APPLY_IDENTITY:
            this.m01 = shx;
            this.m10 = shy;
            if (this.m01 !== 0.0 || this.m10 !== 0.0) {
                this.state = state | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_SHEAR;
            }
            return;
        }
    }

    /** Sets this transform to the translation by (tx, ty). */
    public setToTranslation(tx: number, ty: number): void {
        this.m00 = 1.0;
        this.m10 = 0.0;
        this.m01 = 0.0;
        this.m11 = 1.0;
        this.m02 = tx;
        this.m12 = ty;
        if (tx !== 0.0 || ty !== 0.0) {
            this.state = AffineTransform.APPLY_TRANSLATE;
        } else {
            this.state = AffineTransform.APPLY_IDENTITY;
        }
    }

    /** Sets this transform to the rotation by <code>theta</code> radians, about the origin or about the anchor point. */
    public setToRotation(...args: [number] | [number, number, number]): void {
        const theta = args[0];
        let sin = Math.sin(theta);
        let cos: number;
        if (sin === 1.0 || sin === -1.0) {
            cos = 0.0;
            this.state = AffineTransform.APPLY_SHEAR;
        } else {
            cos = Math.cos(theta);
            if (cos === -1.0) {
                sin = 0.0;
                this.state = AffineTransform.APPLY_SCALE;
            } else if (cos === 1.0) {
                sin = 0.0;
                this.state = AffineTransform.APPLY_IDENTITY;
            } else {
                this.state = AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE;
            }
        }
        this.m00 = cos;
        this.m10 = sin;
        this.m01 = -sin;
        this.m11 = cos;
        this.m02 = 0.0;
        this.m12 = 0.0;
        if (args.length === 3) {
            const oneMinusCos = 1.0 - this.m00;
            this.m02 = args[1] * oneMinusCos + args[2] * sin;
            this.m12 = args[2] * oneMinusCos - args[1] * sin;
            if (this.m02 !== 0.0 || this.m12 !== 0.0) {
                this.state |= AffineTransform.APPLY_TRANSLATE;
            }
        }
    }

    /** Sets this transform to the scale by (sx, sy). */
    public setToScale(sx: number, sy: number): void {
        this.m00 = sx;
        this.m10 = 0.0;
        this.m01 = 0.0;
        this.m11 = sy;
        this.m02 = 0.0;
        this.m12 = 0.0;
        if (sx !== 1.0 || sy !== 1.0) {
            this.state = AffineTransform.APPLY_SCALE;
        } else {
            this.state = AffineTransform.APPLY_IDENTITY;
        }
    }

    /** Sets this transform to a copy of another, or to the given matrix. */
    public setTransform(...args: [AffineTransform] | [number, number, number, number, number, number]): void {
        if (args.length === 1) {
            const transform = args[0];
            this.m00 = transform.m00;
            this.m10 = transform.m10;
            this.m01 = transform.m01;
            this.m11 = transform.m11;
            this.m02 = transform.m02;
            this.m12 = transform.m12;
            this.state = transform.state;
        } else {
            this.m00 = args[0];
            this.m10 = args[1];
            this.m01 = args[2];
            this.m11 = args[3];
            this.m02 = args[4];
            this.m12 = args[5];
            this.updateState();
        }
    }

    /** Concatenates a transform to this one: the result applies the given transform first, then this one's. */
    public concatenate(transform: AffineTransform): void {
        let m0: number;
        let m1: number;
        const mystate = this.state;
        const txstate = transform.state;
        switch ((txstate << AffineTransform.HI_SHIFT) | mystate) {
        // the transform is the identity
        case (AffineTransform.APPLY_IDENTITY << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_IDENTITY:
        case (AffineTransform.APPLY_IDENTITY << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_IDENTITY << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SCALE:
        case (AffineTransform.APPLY_IDENTITY << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_IDENTITY << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR:
        case (AffineTransform.APPLY_IDENTITY << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_IDENTITY << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE:
        case (AffineTransform.APPLY_IDENTITY << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
            return;
        // this transform is the identity
        case ((AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE) << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_IDENTITY:
            this.m01 = transform.m01;
            this.m10 = transform.m10;
            // falls through
        case ((AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE) << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_IDENTITY:
            this.m00 = transform.m00;
            this.m11 = transform.m11;
            // falls through
        case (AffineTransform.APPLY_TRANSLATE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_IDENTITY:
            this.m02 = transform.m02;
            this.m12 = transform.m12;
            this.state = txstate;
            return;
        case ((AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE) << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_IDENTITY:
            this.m01 = transform.m01;
            this.m10 = transform.m10;
            // falls through
        case (AffineTransform.APPLY_SCALE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_IDENTITY:
            this.m00 = transform.m00;
            this.m11 = transform.m11;
            this.state = txstate;
            return;
        case ((AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE) << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_IDENTITY:
            this.m02 = transform.m02;
            this.m12 = transform.m12;
            // falls through
        case (AffineTransform.APPLY_SHEAR << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_IDENTITY:
            this.m01 = transform.m01;
            this.m10 = transform.m10;
            this.m00 = this.m11 = 0.0;
            this.state = txstate;
            return;
        // the transform is a translation
        case (AffineTransform.APPLY_TRANSLATE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_TRANSLATE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE:
        case (AffineTransform.APPLY_TRANSLATE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_TRANSLATE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR:
        case (AffineTransform.APPLY_TRANSLATE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_TRANSLATE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SCALE:
        case (AffineTransform.APPLY_TRANSLATE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_TRANSLATE:
            this.translate(transform.m02, transform.m12);
            return;
        // the transform is a scale
        case (AffineTransform.APPLY_SCALE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_SCALE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE:
        case (AffineTransform.APPLY_SCALE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_SCALE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR:
        case (AffineTransform.APPLY_SCALE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_SCALE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SCALE:
        case (AffineTransform.APPLY_SCALE << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_TRANSLATE:
            this.scale(transform.m00, transform.m11);
            return;
        // the transform is a shear
        case (AffineTransform.APPLY_SHEAR << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_SHEAR << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE: {
            const t01 = transform.m01;
            const t10 = transform.m10;
            m0 = this.m00;
            this.m00 = this.m01 * t10;
            this.m01 = m0 * t01;
            m0 = this.m10;
            this.m10 = this.m11 * t10;
            this.m11 = m0 * t01;
            return;
        }
        case (AffineTransform.APPLY_SHEAR << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_SHEAR << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SHEAR:
            this.m00 = this.m01 * transform.m10;
            this.m01 = 0.0;
            this.m11 = this.m10 * transform.m01;
            this.m10 = 0.0;
            this.state = mystate ^ (AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE);
            return;
        case (AffineTransform.APPLY_SHEAR << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case (AffineTransform.APPLY_SHEAR << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_SCALE:
            this.m01 = this.m00 * transform.m01;
            this.m00 = 0.0;
            this.m10 = this.m11 * transform.m10;
            this.m11 = 0.0;
            this.state = mystate ^ (AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE);
            return;
        case (AffineTransform.APPLY_SHEAR << AffineTransform.HI_SHIFT) | AffineTransform.APPLY_TRANSLATE:
            this.m00 = 0.0;
            this.m01 = transform.m01;
            this.m10 = transform.m10;
            this.m11 = 0.0;
            this.state = AffineTransform.APPLY_TRANSLATE | AffineTransform.APPLY_SHEAR;
            return;
        }
        // the general case
        const t00 = transform.m00;
        const t01 = transform.m01;
        const t02 = transform.m02;
        const t10 = transform.m10;
        const t11 = transform.m11;
        const t12 = transform.m12;
        switch (mystate) {
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE:
            this.state = mystate | txstate;
            // falls through
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
            m0 = this.m00;
            m1 = this.m01;
            this.m00 = t00 * m0 + t10 * m1;
            this.m01 = t01 * m0 + t11 * m1;
            this.m02 += t02 * m0 + t12 * m1;
            m0 = this.m10;
            m1 = this.m11;
            this.m10 = t00 * m0 + t10 * m1;
            this.m11 = t01 * m0 + t11 * m1;
            this.m12 += t02 * m0 + t12 * m1;
            return;
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE:
        case AffineTransform.APPLY_SHEAR:
            m0 = this.m01;
            this.m00 = t10 * m0;
            this.m01 = t11 * m0;
            this.m02 += t12 * m0;
            m0 = this.m10;
            this.m10 = t00 * m0;
            this.m11 = t01 * m0;
            this.m12 += t02 * m0;
            break;
        case AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
        case AffineTransform.APPLY_SCALE:
            m0 = this.m00;
            this.m00 = t00 * m0;
            this.m01 = t01 * m0;
            this.m02 += t02 * m0;
            m0 = this.m11;
            this.m10 = t10 * m0;
            this.m11 = t11 * m0;
            this.m12 += t12 * m0;
            break;
        case AffineTransform.APPLY_TRANSLATE:
            this.m00 = t00;
            this.m01 = t01;
            this.m02 += t02;
            this.m10 = t10;
            this.m11 = t11;
            this.m12 += t12;
            this.state = txstate | AffineTransform.APPLY_TRANSLATE;
            return;
        }
        this.updateState();
    }

    /**
     * Transforms a point, stored in <code>destination</code> or in a new point of the class of the source when it is null, or
     * <code>numPts</code> points of <code>srcPts</code> (x, y pairs from <code>srcOff</code>) into <code>dstPts</code> from
     * <code>dstOff</code>. A <code>Float32Array</code> destination holds the coordinates rounded to floats, as Java's
     * <code>float[]</code> does; the arrays may overlap.
     */
    public transform(source: Point2D, destination: Point2D | null): Point2D;
    public transform(srcPts: PathCoordinates, srcOff: number, dstPts: PathCoordinates, dstOff: number, numPts: number): void;
    public transform(...args: [Point2D, Point2D | null] | [PathCoordinates, number, PathCoordinates, number, number]): Point2D | void {
        if (args.length === 2) {
            return this.transformPoint(args[0], args[1]);
        }
        const srcPts = args[0];
        let srcOff = args[1];
        const dstPts = args[2];
        let dstOff = args[3];
        let numPts = args[4];
        if (dstPts === srcPts && dstOff > srcOff && dstOff < srcOff + numPts * 2) {
            Arrays.arraycopy(srcPts, srcOff, dstPts, dstOff, numPts * 2);
            srcOff = dstOff;
        }
        switch (this.state) {
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
            while (--numPts >= 0) {
                const x = srcPts[srcOff++];
                const y = srcPts[srcOff++];
                dstPts[dstOff++] = this.m00 * x + this.m01 * y + this.m02;
                dstPts[dstOff++] = this.m10 * x + this.m11 * y + this.m12;
            }
            return;
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE:
            while (--numPts >= 0) {
                const x = srcPts[srcOff++];
                const y = srcPts[srcOff++];
                dstPts[dstOff++] = this.m00 * x + this.m01 * y;
                dstPts[dstOff++] = this.m10 * x + this.m11 * y;
            }
            return;
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE:
            while (--numPts >= 0) {
                const x = srcPts[srcOff++];
                dstPts[dstOff++] = this.m01 * srcPts[srcOff++] + this.m02;
                dstPts[dstOff++] = this.m10 * x + this.m12;
            }
            return;
        case AffineTransform.APPLY_SHEAR:
            while (--numPts >= 0) {
                const x = srcPts[srcOff++];
                dstPts[dstOff++] = this.m01 * srcPts[srcOff++];
                dstPts[dstOff++] = this.m10 * x;
            }
            return;
        case AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
            while (--numPts >= 0) {
                dstPts[dstOff++] = this.m00 * srcPts[srcOff++] + this.m02;
                dstPts[dstOff++] = this.m11 * srcPts[srcOff++] + this.m12;
            }
            return;
        case AffineTransform.APPLY_SCALE:
            while (--numPts >= 0) {
                dstPts[dstOff++] = this.m00 * srcPts[srcOff++];
                dstPts[dstOff++] = this.m11 * srcPts[srcOff++];
            }
            return;
        case AffineTransform.APPLY_TRANSLATE:
            while (--numPts >= 0) {
                dstPts[dstOff++] = srcPts[srcOff++] + this.m02;
                dstPts[dstOff++] = srcPts[srcOff++] + this.m12;
            }
            return;
        case AffineTransform.APPLY_IDENTITY:
            if (srcPts !== dstPts || srcOff !== dstOff) {
                Arrays.arraycopy(srcPts, srcOff, dstPts, dstOff, numPts * 2);
            }
            return;
        }
    }

    private transformPoint(source: Point2D, destination: Point2D | null): Point2D {
        const dst = destination != null ? destination : source instanceof Point2D.Double ? new Point2D.Double() : new Point2D.Float();
        const x = source.getX();
        const y = source.getY();
        switch (this.state) {
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
            dst.setLocation(x * this.m00 + y * this.m01 + this.m02, x * this.m10 + y * this.m11 + this.m12);
            break;
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_SCALE:
            dst.setLocation(x * this.m00 + y * this.m01, x * this.m10 + y * this.m11);
            break;
        case AffineTransform.APPLY_SHEAR | AffineTransform.APPLY_TRANSLATE:
            dst.setLocation(y * this.m01 + this.m02, x * this.m10 + this.m12);
            break;
        case AffineTransform.APPLY_SHEAR:
            dst.setLocation(y * this.m01, x * this.m10);
            break;
        case AffineTransform.APPLY_SCALE | AffineTransform.APPLY_TRANSLATE:
            dst.setLocation(x * this.m00 + this.m02, y * this.m11 + this.m12);
            break;
        case AffineTransform.APPLY_SCALE:
            dst.setLocation(x * this.m00, y * this.m11);
            break;
        case AffineTransform.APPLY_TRANSLATE:
            dst.setLocation(x + this.m02, y + this.m12);
            break;
        case AffineTransform.APPLY_IDENTITY:
            dst.setLocation(x, y);
            break;
        }
        return dst;
    }

    /** Returns a copy of this transform. */
    public clone(): AffineTransform {
        const clone: AffineTransform = Object.create(Object.getPrototypeOf(this));
        Object.assign(clone, this);
        return clone;
    }
}
