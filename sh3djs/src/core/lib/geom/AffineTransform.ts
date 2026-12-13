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
namespace java.awt.geom {
    /** The state of a transform: which of translation, scale and shear the matrix applies. */
    const APPLY_IDENTITY = 0;
    const APPLY_TRANSLATE = 1;
    const APPLY_SCALE = 2;
    const APPLY_SHEAR = 4;
    const HI_SHIFT = 3;

    /** The state a quarter turn gives, by the state before it. */
    const ROT90_CONVERSION: number[] = [
        APPLY_SHEAR,
        APPLY_SHEAR | APPLY_TRANSLATE,
        APPLY_SHEAR,
        APPLY_SHEAR | APPLY_TRANSLATE,
        APPLY_SCALE,
        APPLY_SCALE | APPLY_TRANSLATE,
        APPLY_SHEAR | APPLY_SCALE,
        APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE
    ];

    export class AffineTransform {
        public static readonly __class: string = "java.awt.geom.AffineTransform";

        public static readonly __interfaces: string[] = ["java.lang.Cloneable", "java.io.Serializable"];

        /** The type of the identity. */
        public static readonly TYPE_IDENTITY: number = 0;

        /** The type of a translation. */
        public static readonly TYPE_TRANSLATION: number = 1;

        /** The type of a uniform scale. */
        public static readonly TYPE_UNIFORM_SCALE: number = 2;

        /** The type of a scale that is not uniform. */
        public static readonly TYPE_GENERAL_SCALE: number = 4;

        /** The type of a transform that flips. */
        public static readonly TYPE_FLIP: number = 64;

        /** The type of a quarter-turn rotation. */
        public static readonly TYPE_QUADRANT_ROTATION: number = 8;

        /** The type of a rotation of any angle. */
        public static readonly TYPE_GENERAL_ROTATION: number = 16;

        /** The type of a transform that is none of the others. */
        public static readonly TYPE_GENERAL_TRANSFORM: number = 32;

        private static readonly TYPE_UNKNOWN: number = -1;

        private m00: number;

        private m10: number;

        private m01: number;

        private m11: number;

        private m02: number;

        private m12: number;

        private state: number;

        private type: number;

        /** Creates the identity, a copy of a transform, or the transform of the given matrix (the columns of m00, m10 then m01, m11 then m02, m12). */
        public constructor(...args: [] | [AffineTransform] | [number, number, number, number, number, number]) {
            if (args.length === 0) {
                this.m00 = this.m11 = 1.0;
                this.m10 = this.m01 = this.m02 = this.m12 = 0.0;
                this.state = APPLY_IDENTITY;
                this.type = AffineTransform.TYPE_IDENTITY;
            } else if (args.length === 1) {
                const transform = args[0];
                this.m00 = transform.m00;
                this.m10 = transform.m10;
                this.m01 = transform.m01;
                this.m11 = transform.m11;
                this.m02 = transform.m02;
                this.m12 = transform.m12;
                this.state = transform.state;
                this.type = transform.type;
            } else {
                this.m00 = args[0];
                this.m10 = args[1];
                this.m01 = args[2];
                this.m11 = args[3];
                this.m02 = args[4];
                this.m12 = args[5];
                this.state = APPLY_IDENTITY;
                this.type = AffineTransform.TYPE_UNKNOWN;
                this.updateState();
            }
        }

        /** Returns the transform with the given matrix and state, which the caller knows. */
        private static withState(m00: number, m10: number, m01: number, m11: number, m02: number, m12: number, state: number): AffineTransform {
            const transform = new AffineTransform();
            transform.m00 = m00;
            transform.m10 = m10;
            transform.m01 = m01;
            transform.m11 = m11;
            transform.m02 = m02;
            transform.m12 = m12;
            transform.state = state;
            transform.type = AffineTransform.TYPE_UNKNOWN;
            return transform;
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

        /** Returns the type of this transform: the bits of the TYPE_ constants that describe it. */
        public getType(): number {
            if (this.type === AffineTransform.TYPE_UNKNOWN) {
                this.calculateType();
            }
            return this.type;
        }

        private calculateType(): void {
            let ret = AffineTransform.TYPE_IDENTITY;
            let sgn0: boolean;
            let sgn1: boolean;
            let m0: number;
            let m1: number;
            let m2: number;
            let m3: number;
            this.updateState();
            switch (this.state) {
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
                ret = AffineTransform.TYPE_TRANSLATION;
                // falls through
            case APPLY_SHEAR | APPLY_SCALE:
                if ((m0 = this.m00) * (m2 = this.m01) + (m3 = this.m10) * (m1 = this.m11) !== 0) {
                    this.type = AffineTransform.TYPE_GENERAL_TRANSFORM;
                    return;
                }
                sgn0 = m0 >= 0.0;
                sgn1 = m1 >= 0.0;
                if (sgn0 === sgn1) {
                    if (m0 !== m1 || m2 !== -m3) {
                        ret |= AffineTransform.TYPE_GENERAL_ROTATION | AffineTransform.TYPE_GENERAL_SCALE;
                    } else if (m0 * m1 - m2 * m3 !== 1.0) {
                        ret |= AffineTransform.TYPE_GENERAL_ROTATION | AffineTransform.TYPE_UNIFORM_SCALE;
                    } else {
                        ret |= AffineTransform.TYPE_GENERAL_ROTATION;
                    }
                } else if (m0 !== -m1 || m2 !== m3) {
                    ret |= AffineTransform.TYPE_GENERAL_ROTATION | AffineTransform.TYPE_FLIP | AffineTransform.TYPE_GENERAL_SCALE;
                } else {
                    // Java also tests m0 * m1 - m2 * m3 !== 1.0 here, which always holds: m0 = -m1 and m2 = m3 make it -(m0 * m0 + m2 * m2)
                    ret |= AffineTransform.TYPE_GENERAL_ROTATION | AffineTransform.TYPE_FLIP | AffineTransform.TYPE_UNIFORM_SCALE;
                }
                break;
            case APPLY_SHEAR | APPLY_TRANSLATE:
                ret = AffineTransform.TYPE_TRANSLATION;
                // falls through
            case APPLY_SHEAR:
                sgn0 = (m0 = this.m01) >= 0.0;
                sgn1 = (m1 = this.m10) >= 0.0;
                if (sgn0 !== sgn1) {
                    if (m0 !== -m1) {
                        ret |= AffineTransform.TYPE_QUADRANT_ROTATION | AffineTransform.TYPE_GENERAL_SCALE;
                    } else if (m0 !== 1.0 && m0 !== -1.0) {
                        ret |= AffineTransform.TYPE_QUADRANT_ROTATION | AffineTransform.TYPE_UNIFORM_SCALE;
                    } else {
                        ret |= AffineTransform.TYPE_QUADRANT_ROTATION;
                    }
                } else if (m0 === m1) {
                    ret |= AffineTransform.TYPE_QUADRANT_ROTATION | AffineTransform.TYPE_FLIP | AffineTransform.TYPE_UNIFORM_SCALE;
                } else {
                    ret |= AffineTransform.TYPE_QUADRANT_ROTATION | AffineTransform.TYPE_FLIP | AffineTransform.TYPE_GENERAL_SCALE;
                }
                break;
            case APPLY_SCALE | APPLY_TRANSLATE:
                ret = AffineTransform.TYPE_TRANSLATION;
                // falls through
            case APPLY_SCALE:
                sgn0 = (m0 = this.m00) >= 0.0;
                sgn1 = (m1 = this.m11) >= 0.0;
                if (sgn0 === sgn1) {
                    if (sgn0) {
                        if (m0 === m1) {
                            ret |= AffineTransform.TYPE_UNIFORM_SCALE;
                        } else {
                            ret |= AffineTransform.TYPE_GENERAL_SCALE;
                        }
                    } else if (m0 !== m1) {
                        ret |= AffineTransform.TYPE_QUADRANT_ROTATION | AffineTransform.TYPE_GENERAL_SCALE;
                    } else if (m0 !== -1.0) {
                        ret |= AffineTransform.TYPE_QUADRANT_ROTATION | AffineTransform.TYPE_UNIFORM_SCALE;
                    } else {
                        ret |= AffineTransform.TYPE_QUADRANT_ROTATION;
                    }
                } else if (m0 === -m1) {
                    if (m0 === 1.0 || m0 === -1.0) {
                        ret |= AffineTransform.TYPE_FLIP;
                    } else {
                        ret |= AffineTransform.TYPE_FLIP | AffineTransform.TYPE_UNIFORM_SCALE;
                    }
                } else {
                    ret |= AffineTransform.TYPE_FLIP | AffineTransform.TYPE_GENERAL_SCALE;
                }
                break;
            case APPLY_TRANSLATE:
                ret = AffineTransform.TYPE_TRANSLATION;
                break;
            case APPLY_IDENTITY:
                break;
            }
            this.type = ret;
        }

        /** Works out the state, and the type when it is known at once, from the matrix. */
        private updateState(): void {
            if (this.m01 === 0.0 && this.m10 === 0.0) {
                if (this.m00 === 1.0 && this.m11 === 1.0) {
                    if (this.m02 === 0.0 && this.m12 === 0.0) {
                        this.state = APPLY_IDENTITY;
                        this.type = AffineTransform.TYPE_IDENTITY;
                    } else {
                        this.state = APPLY_TRANSLATE;
                        this.type = AffineTransform.TYPE_TRANSLATION;
                    }
                } else {
                    this.state = this.m02 === 0.0 && this.m12 === 0.0 ? APPLY_SCALE : APPLY_SCALE | APPLY_TRANSLATE;
                    this.type = AffineTransform.TYPE_UNKNOWN;
                }
            } else {
                if (this.m00 === 0.0 && this.m11 === 0.0) {
                    this.state = this.m02 === 0.0 && this.m12 === 0.0 ? APPLY_SHEAR : APPLY_SHEAR | APPLY_TRANSLATE;
                } else {
                    this.state = this.m02 === 0.0 && this.m12 === 0.0 ? APPLY_SHEAR | APPLY_SCALE : APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE;
                }
                this.type = AffineTransform.TYPE_UNKNOWN;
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
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
                this.m02 = tx * this.m00 + ty * this.m01 + this.m02;
                this.m12 = tx * this.m10 + ty * this.m11 + this.m12;
                if (this.m02 === 0.0 && this.m12 === 0.0) {
                    this.state = APPLY_SHEAR | APPLY_SCALE;
                    if (this.type !== AffineTransform.TYPE_UNKNOWN) {
                        this.type -= AffineTransform.TYPE_TRANSLATION;
                    }
                }
                return;
            case APPLY_SHEAR | APPLY_SCALE:
                this.m02 = tx * this.m00 + ty * this.m01;
                this.m12 = tx * this.m10 + ty * this.m11;
                if (this.m02 !== 0.0 || this.m12 !== 0.0) {
                    this.state = APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE;
                    this.type |= AffineTransform.TYPE_TRANSLATION;
                }
                return;
            case APPLY_SHEAR | APPLY_TRANSLATE:
                this.m02 = ty * this.m01 + this.m02;
                this.m12 = tx * this.m10 + this.m12;
                if (this.m02 === 0.0 && this.m12 === 0.0) {
                    this.state = APPLY_SHEAR;
                    if (this.type !== AffineTransform.TYPE_UNKNOWN) {
                        this.type -= AffineTransform.TYPE_TRANSLATION;
                    }
                }
                return;
            case APPLY_SHEAR:
                this.m02 = ty * this.m01;
                this.m12 = tx * this.m10;
                if (this.m02 !== 0.0 || this.m12 !== 0.0) {
                    this.state = APPLY_SHEAR | APPLY_TRANSLATE;
                    this.type |= AffineTransform.TYPE_TRANSLATION;
                }
                return;
            case APPLY_SCALE | APPLY_TRANSLATE:
                this.m02 = tx * this.m00 + this.m02;
                this.m12 = ty * this.m11 + this.m12;
                if (this.m02 === 0.0 && this.m12 === 0.0) {
                    this.state = APPLY_SCALE;
                    if (this.type !== AffineTransform.TYPE_UNKNOWN) {
                        this.type -= AffineTransform.TYPE_TRANSLATION;
                    }
                }
                return;
            case APPLY_SCALE:
                this.m02 = tx * this.m00;
                this.m12 = ty * this.m11;
                if (this.m02 !== 0.0 || this.m12 !== 0.0) {
                    this.state = APPLY_SCALE | APPLY_TRANSLATE;
                    this.type |= AffineTransform.TYPE_TRANSLATION;
                }
                return;
            case APPLY_TRANSLATE:
                this.m02 = tx + this.m02;
                this.m12 = ty + this.m12;
                if (this.m02 === 0.0 && this.m12 === 0.0) {
                    this.state = APPLY_IDENTITY;
                    this.type = AffineTransform.TYPE_IDENTITY;
                }
                return;
            case APPLY_IDENTITY:
                this.m02 = tx;
                this.m12 = ty;
                if (tx !== 0.0 || ty !== 0.0) {
                    this.state = APPLY_TRANSLATE;
                    this.type = AffineTransform.TYPE_TRANSLATION;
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
            let state = ROT90_CONVERSION[this.state];
            if ((state & (APPLY_SHEAR | APPLY_SCALE)) === APPLY_SCALE && this.m00 === 1.0 && this.m11 === 1.0) {
                state -= APPLY_SCALE;
            }
            this.state = state;
            this.type = AffineTransform.TYPE_UNKNOWN;
        }

        private rotate180(): void {
            this.m00 = -this.m00;
            this.m11 = -this.m11;
            const state = this.state;
            if ((state & APPLY_SHEAR) !== 0) {
                this.m01 = -this.m01;
                this.m10 = -this.m10;
            } else if (this.m00 === 1.0 && this.m11 === 1.0) {
                this.state = state & ~APPLY_SCALE;
            } else {
                this.state = state | APPLY_SCALE;
            }
            this.type = AffineTransform.TYPE_UNKNOWN;
        }

        private rotate270(): void {
            let m0 = this.m00;
            this.m00 = -this.m01;
            this.m01 = m0;
            m0 = this.m10;
            this.m10 = -this.m11;
            this.m11 = m0;
            let state = ROT90_CONVERSION[this.state];
            if ((state & (APPLY_SHEAR | APPLY_SCALE)) === APPLY_SCALE && this.m00 === 1.0 && this.m11 === 1.0) {
                state -= APPLY_SCALE;
            }
            this.state = state;
            this.type = AffineTransform.TYPE_UNKNOWN;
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
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
            case APPLY_SHEAR | APPLY_SCALE:
                this.m00 *= sx;
                this.m11 *= sy;
                // falls through
            case APPLY_SHEAR | APPLY_TRANSLATE:
            case APPLY_SHEAR:
                this.m01 *= sy;
                this.m10 *= sx;
                if (this.m01 === 0 && this.m10 === 0) {
                    state &= APPLY_TRANSLATE;
                    if (this.m00 === 1.0 && this.m11 === 1.0) {
                        this.type = state === APPLY_IDENTITY ? AffineTransform.TYPE_IDENTITY : AffineTransform.TYPE_TRANSLATION;
                    } else {
                        state |= APPLY_SCALE;
                        this.type = AffineTransform.TYPE_UNKNOWN;
                    }
                    this.state = state;
                }
                return;
            case APPLY_SCALE | APPLY_TRANSLATE:
            case APPLY_SCALE:
                this.m00 *= sx;
                this.m11 *= sy;
                if (this.m00 === 1.0 && this.m11 === 1.0) {
                    this.state = state &= APPLY_TRANSLATE;
                    this.type = state === APPLY_IDENTITY ? AffineTransform.TYPE_IDENTITY : AffineTransform.TYPE_TRANSLATION;
                } else {
                    this.type = AffineTransform.TYPE_UNKNOWN;
                }
                return;
            case APPLY_TRANSLATE:
            case APPLY_IDENTITY:
                this.m00 = sx;
                this.m11 = sy;
                if (sx !== 1.0 || sy !== 1.0) {
                    this.state = state | APPLY_SCALE;
                    this.type = AffineTransform.TYPE_UNKNOWN;
                }
                return;
            }
        }

        /** Concatenates a shear by (shx, shy) to this transform. */
        public shear(shx: number, shy: number): void {
            const state = this.state;
            switch (state) {
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
            case APPLY_SHEAR | APPLY_SCALE: {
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
            case APPLY_SHEAR | APPLY_TRANSLATE:
            case APPLY_SHEAR:
                this.m00 = this.m01 * shy;
                this.m11 = this.m10 * shx;
                if (this.m00 !== 0.0 || this.m11 !== 0.0) {
                    this.state = state | APPLY_SCALE;
                }
                this.type = AffineTransform.TYPE_UNKNOWN;
                return;
            case APPLY_SCALE | APPLY_TRANSLATE:
            case APPLY_SCALE:
                this.m01 = this.m00 * shx;
                this.m10 = this.m11 * shy;
                if (this.m01 !== 0.0 || this.m10 !== 0.0) {
                    this.state = state | APPLY_SHEAR;
                }
                this.type = AffineTransform.TYPE_UNKNOWN;
                return;
            case APPLY_TRANSLATE:
            case APPLY_IDENTITY:
                this.m01 = shx;
                this.m10 = shy;
                if (this.m01 !== 0.0 || this.m10 !== 0.0) {
                    this.state = state | APPLY_SCALE | APPLY_SHEAR;
                    this.type = AffineTransform.TYPE_UNKNOWN;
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
                this.state = APPLY_TRANSLATE;
                this.type = AffineTransform.TYPE_TRANSLATION;
            } else {
                this.state = APPLY_IDENTITY;
                this.type = AffineTransform.TYPE_IDENTITY;
            }
        }

        /** Sets this transform to the rotation by <code>theta</code> radians, about the origin or about the anchor point. */
        public setToRotation(...args: [number] | [number, number, number]): void {
            const theta = args[0];
            let sin = Math.sin(theta);
            let cos: number;
            if (sin === 1.0 || sin === -1.0) {
                cos = 0.0;
                this.state = APPLY_SHEAR;
                this.type = AffineTransform.TYPE_QUADRANT_ROTATION;
            } else {
                cos = Math.cos(theta);
                if (cos === -1.0) {
                    sin = 0.0;
                    this.state = APPLY_SCALE;
                    this.type = AffineTransform.TYPE_QUADRANT_ROTATION;
                } else if (cos === 1.0) {
                    sin = 0.0;
                    this.state = APPLY_IDENTITY;
                    this.type = AffineTransform.TYPE_IDENTITY;
                } else {
                    this.state = APPLY_SHEAR | APPLY_SCALE;
                    this.type = AffineTransform.TYPE_GENERAL_ROTATION;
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
                    this.state |= APPLY_TRANSLATE;
                    this.type |= AffineTransform.TYPE_TRANSLATION;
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
                this.state = APPLY_SCALE;
                this.type = AffineTransform.TYPE_UNKNOWN;
            } else {
                this.state = APPLY_IDENTITY;
                this.type = AffineTransform.TYPE_IDENTITY;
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
                this.type = transform.type;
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
            switch ((txstate << HI_SHIFT) | mystate) {
            // the transform is the identity
            case (APPLY_IDENTITY << HI_SHIFT) | APPLY_IDENTITY:
            case (APPLY_IDENTITY << HI_SHIFT) | APPLY_TRANSLATE:
            case (APPLY_IDENTITY << HI_SHIFT) | APPLY_SCALE:
            case (APPLY_IDENTITY << HI_SHIFT) | APPLY_SCALE | APPLY_TRANSLATE:
            case (APPLY_IDENTITY << HI_SHIFT) | APPLY_SHEAR:
            case (APPLY_IDENTITY << HI_SHIFT) | APPLY_SHEAR | APPLY_TRANSLATE:
            case (APPLY_IDENTITY << HI_SHIFT) | APPLY_SHEAR | APPLY_SCALE:
            case (APPLY_IDENTITY << HI_SHIFT) | APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
                return;
            // this transform is the identity
            case ((APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE) << HI_SHIFT) | APPLY_IDENTITY:
                this.m01 = transform.m01;
                this.m10 = transform.m10;
                // falls through
            case ((APPLY_SCALE | APPLY_TRANSLATE) << HI_SHIFT) | APPLY_IDENTITY:
                this.m00 = transform.m00;
                this.m11 = transform.m11;
                // falls through
            case (APPLY_TRANSLATE << HI_SHIFT) | APPLY_IDENTITY:
                this.m02 = transform.m02;
                this.m12 = transform.m12;
                this.state = txstate;
                this.type = transform.type;
                return;
            case ((APPLY_SHEAR | APPLY_SCALE) << HI_SHIFT) | APPLY_IDENTITY:
                this.m01 = transform.m01;
                this.m10 = transform.m10;
                // falls through
            case (APPLY_SCALE << HI_SHIFT) | APPLY_IDENTITY:
                this.m00 = transform.m00;
                this.m11 = transform.m11;
                this.state = txstate;
                this.type = transform.type;
                return;
            case ((APPLY_SHEAR | APPLY_TRANSLATE) << HI_SHIFT) | APPLY_IDENTITY:
                this.m02 = transform.m02;
                this.m12 = transform.m12;
                // falls through
            case (APPLY_SHEAR << HI_SHIFT) | APPLY_IDENTITY:
                this.m01 = transform.m01;
                this.m10 = transform.m10;
                this.m00 = this.m11 = 0.0;
                this.state = txstate;
                this.type = transform.type;
                return;
            // the transform is a translation
            case (APPLY_TRANSLATE << HI_SHIFT) | APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
            case (APPLY_TRANSLATE << HI_SHIFT) | APPLY_SHEAR | APPLY_SCALE:
            case (APPLY_TRANSLATE << HI_SHIFT) | APPLY_SHEAR | APPLY_TRANSLATE:
            case (APPLY_TRANSLATE << HI_SHIFT) | APPLY_SHEAR:
            case (APPLY_TRANSLATE << HI_SHIFT) | APPLY_SCALE | APPLY_TRANSLATE:
            case (APPLY_TRANSLATE << HI_SHIFT) | APPLY_SCALE:
            case (APPLY_TRANSLATE << HI_SHIFT) | APPLY_TRANSLATE:
                this.translate(transform.m02, transform.m12);
                return;
            // the transform is a scale
            case (APPLY_SCALE << HI_SHIFT) | APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
            case (APPLY_SCALE << HI_SHIFT) | APPLY_SHEAR | APPLY_SCALE:
            case (APPLY_SCALE << HI_SHIFT) | APPLY_SHEAR | APPLY_TRANSLATE:
            case (APPLY_SCALE << HI_SHIFT) | APPLY_SHEAR:
            case (APPLY_SCALE << HI_SHIFT) | APPLY_SCALE | APPLY_TRANSLATE:
            case (APPLY_SCALE << HI_SHIFT) | APPLY_SCALE:
            case (APPLY_SCALE << HI_SHIFT) | APPLY_TRANSLATE:
                this.scale(transform.m00, transform.m11);
                return;
            // the transform is a shear
            case (APPLY_SHEAR << HI_SHIFT) | APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
            case (APPLY_SHEAR << HI_SHIFT) | APPLY_SHEAR | APPLY_SCALE: {
                const t01 = transform.m01;
                const t10 = transform.m10;
                m0 = this.m00;
                this.m00 = this.m01 * t10;
                this.m01 = m0 * t01;
                m0 = this.m10;
                this.m10 = this.m11 * t10;
                this.m11 = m0 * t01;
                this.type = AffineTransform.TYPE_UNKNOWN;
                return;
            }
            case (APPLY_SHEAR << HI_SHIFT) | APPLY_SHEAR | APPLY_TRANSLATE:
            case (APPLY_SHEAR << HI_SHIFT) | APPLY_SHEAR:
                this.m00 = this.m01 * transform.m10;
                this.m01 = 0.0;
                this.m11 = this.m10 * transform.m01;
                this.m10 = 0.0;
                this.state = mystate ^ (APPLY_SHEAR | APPLY_SCALE);
                this.type = AffineTransform.TYPE_UNKNOWN;
                return;
            case (APPLY_SHEAR << HI_SHIFT) | APPLY_SCALE | APPLY_TRANSLATE:
            case (APPLY_SHEAR << HI_SHIFT) | APPLY_SCALE:
                this.m01 = this.m00 * transform.m01;
                this.m00 = 0.0;
                this.m10 = this.m11 * transform.m10;
                this.m11 = 0.0;
                this.state = mystate ^ (APPLY_SHEAR | APPLY_SCALE);
                this.type = AffineTransform.TYPE_UNKNOWN;
                return;
            case (APPLY_SHEAR << HI_SHIFT) | APPLY_TRANSLATE:
                this.m00 = 0.0;
                this.m01 = transform.m01;
                this.m10 = transform.m10;
                this.m11 = 0.0;
                this.state = APPLY_TRANSLATE | APPLY_SHEAR;
                this.type = AffineTransform.TYPE_UNKNOWN;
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
            case APPLY_SHEAR | APPLY_SCALE:
                this.state = mystate | txstate;
                // falls through
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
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
                this.type = AffineTransform.TYPE_UNKNOWN;
                return;
            case APPLY_SHEAR | APPLY_TRANSLATE:
            case APPLY_SHEAR:
                m0 = this.m01;
                this.m00 = t10 * m0;
                this.m01 = t11 * m0;
                this.m02 += t12 * m0;
                m0 = this.m10;
                this.m10 = t00 * m0;
                this.m11 = t01 * m0;
                this.m12 += t02 * m0;
                break;
            case APPLY_SCALE | APPLY_TRANSLATE:
            case APPLY_SCALE:
                m0 = this.m00;
                this.m00 = t00 * m0;
                this.m01 = t01 * m0;
                this.m02 += t02 * m0;
                m0 = this.m11;
                this.m10 = t10 * m0;
                this.m11 = t11 * m0;
                this.m12 += t12 * m0;
                break;
            case APPLY_TRANSLATE:
                this.m00 = t00;
                this.m01 = t01;
                this.m02 += t02;
                this.m10 = t10;
                this.m11 = t11;
                this.m12 += t12;
                this.state = txstate | APPLY_TRANSLATE;
                this.type = AffineTransform.TYPE_UNKNOWN;
                return;
            }
            this.updateState();
        }

        /** The text of the NoninvertibleTransformException of a determinant of at most Double.MIN_VALUE, as Java prints it. */
        private static determinantMessage(det: number): string {
            if (det === 0) {
                return 1 / det < 0 ? "Determinant is -0.0" : "Determinant is 0.0";
            }
            return det < 0 ? "Determinant is -4.9E-324" : "Determinant is 4.9E-324";
        }

        /** Returns the inverse of this transform, or throws when it has none. */
        public createInverse(): AffineTransform {
            let det: number;
            switch (this.state) {
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
                det = this.m00 * this.m11 - this.m01 * this.m10;
                if (Math.abs(det) <= 5e-324) {
                    throw new NoninvertibleTransformException(AffineTransform.determinantMessage(det));
                }
                return AffineTransform.withState(this.m11 / det, -this.m10 / det, -this.m01 / det, this.m00 / det,
                    (this.m01 * this.m12 - this.m11 * this.m02) / det, (this.m10 * this.m02 - this.m00 * this.m12) / det,
                    APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE);
            case APPLY_SHEAR | APPLY_SCALE:
                det = this.m00 * this.m11 - this.m01 * this.m10;
                if (Math.abs(det) <= 5e-324) {
                    throw new NoninvertibleTransformException(AffineTransform.determinantMessage(det));
                }
                return AffineTransform.withState(this.m11 / det, -this.m10 / det, -this.m01 / det, this.m00 / det, 0.0, 0.0,
                    APPLY_SHEAR | APPLY_SCALE);
            case APPLY_SHEAR | APPLY_TRANSLATE:
                if (this.m01 === 0.0 || this.m10 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                return AffineTransform.withState(0.0, 1.0 / this.m01, 1.0 / this.m10, 0.0, -this.m12 / this.m10, -this.m02 / this.m01,
                    APPLY_SHEAR | APPLY_TRANSLATE);
            case APPLY_SHEAR:
                if (this.m01 === 0.0 || this.m10 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                return AffineTransform.withState(0.0, 1.0 / this.m01, 1.0 / this.m10, 0.0, 0.0, 0.0, APPLY_SHEAR);
            case APPLY_SCALE | APPLY_TRANSLATE:
                if (this.m00 === 0.0 || this.m11 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                return AffineTransform.withState(1.0 / this.m00, 0.0, 0.0, 1.0 / this.m11, -this.m02 / this.m00, -this.m12 / this.m11,
                    APPLY_SCALE | APPLY_TRANSLATE);
            case APPLY_SCALE:
                if (this.m00 === 0.0 || this.m11 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                return AffineTransform.withState(1.0 / this.m00, 0.0, 0.0, 1.0 / this.m11, 0.0, 0.0, APPLY_SCALE);
            case APPLY_TRANSLATE:
                return AffineTransform.withState(1.0, 0.0, 0.0, 1.0, -this.m02, -this.m12, APPLY_TRANSLATE);
            default:
                return new AffineTransform();
            }
        }

        /** Inverts this transform in place, or throws when it has no inverse. */
        public invert(): void {
            let det: number;
            switch (this.state) {
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE: {
                const m00 = this.m00;
                const m01 = this.m01;
                const m02 = this.m02;
                const m10 = this.m10;
                const m11 = this.m11;
                const m12 = this.m12;
                det = m00 * m11 - m01 * m10;
                if (Math.abs(det) <= 5e-324) {
                    throw new NoninvertibleTransformException(AffineTransform.determinantMessage(det));
                }
                this.m00 = m11 / det;
                this.m10 = -m10 / det;
                this.m01 = -m01 / det;
                this.m11 = m00 / det;
                this.m02 = (m01 * m12 - m11 * m02) / det;
                this.m12 = (m10 * m02 - m00 * m12) / det;
                break;
            }
            case APPLY_SHEAR | APPLY_SCALE: {
                const m00 = this.m00;
                const m01 = this.m01;
                const m10 = this.m10;
                const m11 = this.m11;
                det = m00 * m11 - m01 * m10;
                if (Math.abs(det) <= 5e-324) {
                    throw new NoninvertibleTransformException(AffineTransform.determinantMessage(det));
                }
                this.m00 = m11 / det;
                this.m10 = -m10 / det;
                this.m01 = -m01 / det;
                this.m11 = m00 / det;
                break;
            }
            case APPLY_SHEAR | APPLY_TRANSLATE: {
                const m01 = this.m01;
                const m02 = this.m02;
                const m10 = this.m10;
                const m12 = this.m12;
                if (m01 === 0.0 || m10 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                this.m10 = 1.0 / m01;
                this.m01 = 1.0 / m10;
                this.m02 = -m12 / m10;
                this.m12 = -m02 / m01;
                break;
            }
            case APPLY_SHEAR: {
                const m01 = this.m01;
                const m10 = this.m10;
                if (m01 === 0.0 || m10 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                this.m10 = 1.0 / m01;
                this.m01 = 1.0 / m10;
                break;
            }
            case APPLY_SCALE | APPLY_TRANSLATE: {
                const m00 = this.m00;
                const m02 = this.m02;
                const m11 = this.m11;
                const m12 = this.m12;
                if (m00 === 0.0 || m11 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                this.m00 = 1.0 / m00;
                this.m11 = 1.0 / m11;
                this.m02 = -m02 / m00;
                this.m12 = -m12 / m11;
                break;
            }
            case APPLY_SCALE: {
                const m00 = this.m00;
                const m11 = this.m11;
                if (m00 === 0.0 || m11 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                this.m00 = 1.0 / m00;
                this.m11 = 1.0 / m11;
                break;
            }
            case APPLY_TRANSLATE:
                this.m02 = -this.m02;
                this.m12 = -this.m12;
                break;
            }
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
                System.arraycopy(srcPts, srcOff, dstPts, dstOff, numPts * 2);
                srcOff = dstOff;
            }
            switch (this.state) {
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
                while (--numPts >= 0) {
                    const x = srcPts[srcOff++];
                    const y = srcPts[srcOff++];
                    dstPts[dstOff++] = this.m00 * x + this.m01 * y + this.m02;
                    dstPts[dstOff++] = this.m10 * x + this.m11 * y + this.m12;
                }
                return;
            case APPLY_SHEAR | APPLY_SCALE:
                while (--numPts >= 0) {
                    const x = srcPts[srcOff++];
                    const y = srcPts[srcOff++];
                    dstPts[dstOff++] = this.m00 * x + this.m01 * y;
                    dstPts[dstOff++] = this.m10 * x + this.m11 * y;
                }
                return;
            case APPLY_SHEAR | APPLY_TRANSLATE:
                while (--numPts >= 0) {
                    const x = srcPts[srcOff++];
                    dstPts[dstOff++] = this.m01 * srcPts[srcOff++] + this.m02;
                    dstPts[dstOff++] = this.m10 * x + this.m12;
                }
                return;
            case APPLY_SHEAR:
                while (--numPts >= 0) {
                    const x = srcPts[srcOff++];
                    dstPts[dstOff++] = this.m01 * srcPts[srcOff++];
                    dstPts[dstOff++] = this.m10 * x;
                }
                return;
            case APPLY_SCALE | APPLY_TRANSLATE:
                while (--numPts >= 0) {
                    dstPts[dstOff++] = this.m00 * srcPts[srcOff++] + this.m02;
                    dstPts[dstOff++] = this.m11 * srcPts[srcOff++] + this.m12;
                }
                return;
            case APPLY_SCALE:
                while (--numPts >= 0) {
                    dstPts[dstOff++] = this.m00 * srcPts[srcOff++];
                    dstPts[dstOff++] = this.m11 * srcPts[srcOff++];
                }
                return;
            case APPLY_TRANSLATE:
                while (--numPts >= 0) {
                    dstPts[dstOff++] = srcPts[srcOff++] + this.m02;
                    dstPts[dstOff++] = srcPts[srcOff++] + this.m12;
                }
                return;
            case APPLY_IDENTITY:
                if (srcPts !== dstPts || srcOff !== dstOff) {
                    System.arraycopy(srcPts, srcOff, dstPts, dstOff, numPts * 2);
                }
                return;
            }
        }

        private transformPoint(source: Point2D, destination: Point2D | null): Point2D {
            const dst = destination != null ? destination : source instanceof Point2D.Double ? new Point2D.Double() : new Point2D.Float();
            const x = source.getX();
            const y = source.getY();
            switch (this.state) {
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
                dst.setLocation(x * this.m00 + y * this.m01 + this.m02, x * this.m10 + y * this.m11 + this.m12);
                break;
            case APPLY_SHEAR | APPLY_SCALE:
                dst.setLocation(x * this.m00 + y * this.m01, x * this.m10 + y * this.m11);
                break;
            case APPLY_SHEAR | APPLY_TRANSLATE:
                dst.setLocation(y * this.m01 + this.m02, x * this.m10 + this.m12);
                break;
            case APPLY_SHEAR:
                dst.setLocation(y * this.m01, x * this.m10);
                break;
            case APPLY_SCALE | APPLY_TRANSLATE:
                dst.setLocation(x * this.m00 + this.m02, y * this.m11 + this.m12);
                break;
            case APPLY_SCALE:
                dst.setLocation(x * this.m00, y * this.m11);
                break;
            case APPLY_TRANSLATE:
                dst.setLocation(x + this.m02, y + this.m12);
                break;
            case APPLY_IDENTITY:
                dst.setLocation(x, y);
                break;
            }
            return dst;
        }

        /**
         * Inverse transforms a point, stored in <code>destination</code> or in a new point of the class of the source when it is null,
         * or <code>numPts</code> points of <code>srcPts</code> into <code>dstPts</code>; throws when this transform has no inverse.
         */
        public inverseTransform(source: Point2D, destination: Point2D | null): Point2D;
        public inverseTransform(srcPts: number[], srcOff: number, dstPts: number[], dstOff: number, numPts: number): void;
        public inverseTransform(...args: [Point2D, Point2D | null] | [number[], number, number[], number, number]): Point2D | void {
            if (args.length === 2) {
                return this.inverseTransformPoint(args[0], args[1]);
            }
            const srcPts = args[0];
            let srcOff = args[1];
            const dstPts = args[2];
            let dstOff = args[3];
            let numPts = args[4];
            let det: number;
            if (dstPts === srcPts && dstOff > srcOff && dstOff < srcOff + numPts * 2) {
                System.arraycopy(srcPts, srcOff, dstPts, dstOff, numPts * 2);
                srcOff = dstOff;
            }
            switch (this.state) {
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
                det = this.m00 * this.m11 - this.m01 * this.m10;
                if (Math.abs(det) <= 5e-324) {
                    throw new NoninvertibleTransformException(AffineTransform.determinantMessage(det));
                }
                while (--numPts >= 0) {
                    const x = srcPts[srcOff++] - this.m02;
                    const y = srcPts[srcOff++] - this.m12;
                    dstPts[dstOff++] = (x * this.m11 - y * this.m01) / det;
                    dstPts[dstOff++] = (y * this.m00 - x * this.m10) / det;
                }
                return;
            case APPLY_SHEAR | APPLY_SCALE:
                det = this.m00 * this.m11 - this.m01 * this.m10;
                if (Math.abs(det) <= 5e-324) {
                    throw new NoninvertibleTransformException(AffineTransform.determinantMessage(det));
                }
                while (--numPts >= 0) {
                    const x = srcPts[srcOff++];
                    const y = srcPts[srcOff++];
                    dstPts[dstOff++] = (x * this.m11 - y * this.m01) / det;
                    dstPts[dstOff++] = (y * this.m00 - x * this.m10) / det;
                }
                return;
            case APPLY_SHEAR | APPLY_TRANSLATE:
                if (this.m01 === 0.0 || this.m10 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                while (--numPts >= 0) {
                    const x = srcPts[srcOff++] - this.m02;
                    dstPts[dstOff++] = (srcPts[srcOff++] - this.m12) / this.m10;
                    dstPts[dstOff++] = x / this.m01;
                }
                return;
            case APPLY_SHEAR:
                if (this.m01 === 0.0 || this.m10 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                while (--numPts >= 0) {
                    const x = srcPts[srcOff++];
                    dstPts[dstOff++] = srcPts[srcOff++] / this.m10;
                    dstPts[dstOff++] = x / this.m01;
                }
                return;
            case APPLY_SCALE | APPLY_TRANSLATE:
                if (this.m00 === 0.0 || this.m11 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                while (--numPts >= 0) {
                    dstPts[dstOff++] = (srcPts[srcOff++] - this.m02) / this.m00;
                    dstPts[dstOff++] = (srcPts[srcOff++] - this.m12) / this.m11;
                }
                return;
            case APPLY_SCALE:
                if (this.m00 === 0.0 || this.m11 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                while (--numPts >= 0) {
                    dstPts[dstOff++] = srcPts[srcOff++] / this.m00;
                    dstPts[dstOff++] = srcPts[srcOff++] / this.m11;
                }
                return;
            case APPLY_TRANSLATE:
                while (--numPts >= 0) {
                    dstPts[dstOff++] = srcPts[srcOff++] - this.m02;
                    dstPts[dstOff++] = srcPts[srcOff++] - this.m12;
                }
                return;
            case APPLY_IDENTITY:
                if (srcPts !== dstPts || srcOff !== dstOff) {
                    System.arraycopy(srcPts, srcOff, dstPts, dstOff, numPts * 2);
                }
                return;
            }
        }

        private inverseTransformPoint(source: Point2D, destination: Point2D | null): Point2D {
            const dst = destination != null ? destination : source instanceof Point2D.Double ? new Point2D.Double() : new Point2D.Float();
            let x = source.getX();
            let y = source.getY();
            switch (this.state) {
            case APPLY_SHEAR | APPLY_SCALE | APPLY_TRANSLATE:
                x -= this.m02;
                y -= this.m12;
                // falls through
            case APPLY_SHEAR | APPLY_SCALE: {
                const det = this.m00 * this.m11 - this.m01 * this.m10;
                if (Math.abs(det) <= 5e-324) {
                    throw new NoninvertibleTransformException(AffineTransform.determinantMessage(det));
                }
                dst.setLocation((x * this.m11 - y * this.m01) / det, (y * this.m00 - x * this.m10) / det);
                break;
            }
            case APPLY_SHEAR | APPLY_TRANSLATE:
                x -= this.m02;
                y -= this.m12;
                // falls through
            case APPLY_SHEAR:
                if (this.m01 === 0.0 || this.m10 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                dst.setLocation(y / this.m10, x / this.m01);
                break;
            case APPLY_SCALE | APPLY_TRANSLATE:
                x -= this.m02;
                y -= this.m12;
                // falls through
            case APPLY_SCALE:
                if (this.m00 === 0.0 || this.m11 === 0.0) {
                    throw new NoninvertibleTransformException("Determinant is 0");
                }
                dst.setLocation(x / this.m00, y / this.m11);
                break;
            case APPLY_TRANSLATE:
                dst.setLocation(x - this.m02, y - this.m12);
                break;
            case APPLY_IDENTITY:
                dst.setLocation(x, y);
                break;
            }
            return dst;
        }

        /** Tells whether this transform is the identity. */
        public isIdentity(): boolean {
            return this.state === APPLY_IDENTITY || this.getType() === AffineTransform.TYPE_IDENTITY;
        }

        /** Returns a copy of this transform. */
        public clone(): AffineTransform {
            const clone: AffineTransform = Object.create(Object.getPrototypeOf(this));
            Object.assign(clone, this);
            return clone;
        }

        /** Tells whether the object is a transform with the same matrix: NaNs are equal, 0 and -0 are not told apart. */
        public equals(obj: unknown): boolean {
            return obj instanceof AffineTransform && AffineTransform.sameElement(this.m00, obj.m00) && AffineTransform.sameElement(this.m01, obj.m01)
                && AffineTransform.sameElement(this.m02, obj.m02) && AffineTransform.sameElement(this.m10, obj.m10)
                && AffineTransform.sameElement(this.m11, obj.m11) && AffineTransform.sameElement(this.m12, obj.m12);
        }

        private static sameElement(a: number, b: number): boolean {
            return a === b || (isNaN(a) && isNaN(b));
        }
    }
}
