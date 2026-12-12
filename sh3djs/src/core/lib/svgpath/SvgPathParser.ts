/*
 * Our own SVG path parser, written for sweethome3djs-ts (docs/FORK.md, "Our own libraries"). It replaces the JSweet conversion of
 * Apache Batik 1.10 that the page loaded as sh3djs/lib/vendor/batik-svgpathparser.js and builds the same shape, to the bit: the
 * grammar, the number reader and the arithmetic follow org.apache.batik.parser.PathParser, NumberParser and AWTPathProducer and
 * org.apache.batik.ext.awt.geom.ExtendedGeneralPath (Apache License 2.0, Copyright The Apache Software Foundation), the references of
 * tests/unit/fixtures/svgpath/paths.txt.
 */
/**
 * Thrown where Batik's PathParser throws a <code>ParseException</code>: the text is not a path of Batik's grammar. It is also thrown
 * where Batik's parser raised another exception (a <code>NullPointerException</code> or an <code>IllegalPathStateException</code>
 * from a path whose first command is not a move to), so that a caller catches one type.
 */
class SvgPathParseException extends Error {
    // An ES5 `class extends Error` returns the Error that `super(...)` made, whose prototype is Error's: without the setPrototypeOf
    // after super(...), instanceof SvgPathParseException is lost (docs/FORK.md, "Defects fixed after the conversion").
    public constructor(message: string) {
        super(message);
        // Object.setPrototypeOf is ES2015: the ES5 library the core compiles against does not declare it
        (Object as unknown as { setPrototypeOf(target: object, prototype: object): object }).setPrototypeOf(this, new.target.prototype);
    }
}

/**
 * Reads the text of an SVG path (the <code>d</code> attribute of a <code>path</code> element: the commands <code>MmLlHhVvCcSsQqTtAaZz</code>
 * with their numbers) as Batik's <code>PathParser</code> reads it, and builds the <code>GeneralPath</code> Batik's
 * <code>AWTPathProducer</code> builds from it. The cut-out shapes of doors, windows and staircases are such texts.
 */
class SvgPathParser {
    /** 10^0 to 10^127 as doubles, the table Batik's NumberParser builds with <code>Math.pow(10, i)</code> on the JVM: correctly rounded powers (V8's pow is one bit off at 10^23). */
    private static readonly POWERS_OF_TEN: number[] = SvgPathParser.powersOfTen();

    private static readonly END: number = -1;

    private readonly text: string;

    private position: number = 0;

    /** The character code at <code>position</code>, or <code>END</code> past the text. */
    private current: number = SvgPathParser.END;

    private readonly builder: SvgPathParser.Builder = new SvgPathParser.Builder();

    private constructor(text: string) {
        this.text = text;
    }

    /**
     * Parses the text of a path.
     * @return the path, in floats, with the even-odd winding rule Batik's producer starts from; an empty path for a text with no command
     * @throws SvgPathParseException when the text is not a path of Batik's grammar
     */
    public static parse(text: string): java.awt.geom.GeneralPath {
        const parser = new SvgPathParser(text);
        parser.readPath();
        return parser.builder.getPath();
    }

    private static powersOfTen(): number[] {
        const powers: number[] = [];
        for (let i = 0; i < 128; i++) {
            powers.push(Number("1e" + i));
        }
        return powers;
    }

    private static isDigit(code: number): boolean {
        return code >= 48 && code <= 57;
    }

    /** Whether a number can start with the character: a sign, a point or a digit. */
    private static startsNumber(code: number): boolean {
        return SvgPathParser.isDigit(code) || code === 43 || code === 45 || code === 46;
    }

    private static isSpace(code: number): boolean {
        return code === 32 || code === 9 || code === 13 || code === 10;
    }

    /** The number of arguments of a command, by its lowercase letter. */
    private static argumentCount(command: string): number {
        switch (command) {
            case "h":
            case "v":
                return 1;
            case "m":
            case "l":
            case "t":
                return 2;
            case "s":
            case "q":
                return 4;
            case "c":
                return 6;
            default:
                return 7;
        }
    }

    private readPath(): void {
        this.next();
        while (this.current !== SvgPathParser.END) {
            if (SvgPathParser.isSpace(this.current)) {
                this.next();
            } else if (this.current === 122 || this.current === 90) {
                this.next();
                this.builder.closePath();
            } else if ("MmLlHhVvCcSsQqTtAa".indexOf(String.fromCharCode(this.current)) >= 0) {
                this.readCommand(String.fromCharCode(this.current));
            } else {
                throw this.unexpected();
            }
        }
    }

    /** Reads a command and every set of arguments that follows it without a new letter; the pairs after a move to are line tos. */
    private readCommand(command: string): void {
        this.next();
        this.skipSpaces();
        let letter = command;
        let numberExpected = true;
        for (;;) {
            if (!SvgPathParser.startsNumber(this.current)) {
                if (numberExpected) {
                    throw this.unexpected();
                }
                return;
            }
            this.apply(letter, this.readArguments(letter));
            numberExpected = this.skipCommaSpacesAndTellComma();
            if (letter === "m" || letter === "M") {
                letter = letter === "m" ? "l" : "L";
            }
        }
    }

    private readArguments(command: string): number[] {
        const count = SvgPathParser.argumentCount(command.toLowerCase());
        const values: number[] = [];
        for (let i = 0; i < count; i++) {
            if (i > 0) {
                this.skipCommaSpaces();
            }
            // an arc's third and fourth arguments are its flags: one character, 0 or 1
            if (count === 7 && (i === 3 || i === 4)) {
                if (this.current !== 48 && this.current !== 49) {
                    throw this.unexpected();
                }
                values.push(this.current - 48);
                this.next();
            } else {
                values.push(this.readNumber());
            }
        }
        return values;
    }

    private apply(command: string, values: number[]): void {
        const relative = command === command.toLowerCase();
        switch (command.toLowerCase()) {
            case "m":
                this.builder.moveTo(relative, values[0], values[1]);
                break;
            case "l":
                this.builder.lineTo(relative, values[0], values[1]);
                break;
            case "h":
                this.builder.horizontalLineTo(relative, values[0]);
                break;
            case "v":
                this.builder.verticalLineTo(relative, values[0]);
                break;
            case "c":
                this.builder.cubicTo(relative, values[0], values[1], values[2], values[3], values[4], values[5]);
                break;
            case "s":
                this.builder.smoothCubicTo(relative, values[0], values[1], values[2], values[3]);
                break;
            case "q":
                this.builder.quadTo(relative, values[0], values[1], values[2], values[3]);
                break;
            case "t":
                this.builder.smoothQuadTo(relative, values[0], values[1]);
                break;
            default:
                this.builder.arcTo(relative, values[0], values[1], values[2], values[3] === 1, values[4] === 1, values[5], values[6]);
                break;
        }
    }

    /**
     * Reads a number as Batik's NumberParser does, and rounds it to a float: at most 9 digits of mantissa and 3 of exponent are
     * kept (the others only move the exponent), a number with no digit but zeros is 0, and an exponent below -125 is 0, from 128 on
     * infinite.
     */
    private readNumber(): number {
        let mantissa = 0;
        let digits = 0;
        let mantissaRead = false;
        let adjust = 0;
        let exponent = 0;
        let exponentDigits = 0;
        let exponentPositive = true;
        // the current character as a local: the checker narrows a property after a comparison, and next() changes it
        let code = this.current;
        const positive = code !== 45;
        if (code === 45 || code === 43) {
            code = this.next();
        }
        if (code !== 46) {
            if (!SvgPathParser.isDigit(code)) {
                throw this.unexpected();
            }
            mantissaRead = true;
            if (code === 48) {
                do {
                    code = this.next();
                } while (code === 48);
                // a zero that no digit, point or exponent follows is the whole number
                if (!SvgPathParser.isDigit(code) && code !== 46 && code !== 69 && code !== 101) {
                    return 0;
                }
            }
            while (SvgPathParser.isDigit(code)) {
                if (digits < 9) {
                    digits++;
                    mantissa = mantissa * 10 + (code - 48);
                } else {
                    adjust++;
                }
                code = this.next();
            }
        }
        if (code === 46) {
            code = this.next();
            if (!SvgPathParser.isDigit(code)) {
                if (!mantissaRead) {
                    throw this.unexpected();
                }
            } else {
                let fraction = true;
                if (code === 48 && digits === 0) {
                    // the zeros after the point, while the mantissa has no digit, only move the exponent
                    do {
                        code = this.next();
                        adjust--;
                    } while (code === 48);
                    if (!SvgPathParser.isDigit(code)) {
                        if (!mantissaRead) {
                            return 0;
                        }
                        fraction = false;
                    }
                }
                while (fraction && SvgPathParser.isDigit(code)) {
                    if (digits < 9) {
                        digits++;
                        mantissa = mantissa * 10 + (code - 48);
                        adjust--;
                    }
                    code = this.next();
                }
            }
        }
        if (code === 69 || code === 101) {
            code = this.next();
            if (code === 45 || code === 43) {
                exponentPositive = code === 43;
                code = this.next();
            }
            if (!SvgPathParser.isDigit(code)) {
                throw this.unexpected();
            }
            while (code === 48) {
                code = this.next();
            }
            while (SvgPathParser.isDigit(code)) {
                if (exponentDigits < 3) {
                    exponentDigits++;
                    exponent = exponent * 10 + (code - 48);
                }
                code = this.next();
            }
        }
        return SvgPathParser.buildFloat(positive ? mantissa : -mantissa, (exponentPositive ? exponent : -exponent) + adjust);
    }

    /** The float of <code>mantissa</code> times 10 to <code>exponent</code>, NumberParser.buildFloat: a double computation, then rounded to a float. */
    private static buildFloat(mantissa: number, exponent: number): number {
        if (exponent < -125 || mantissa === 0) {
            return 0;
        }
        if (exponent >= 128) {
            return mantissa > 0 ? Infinity : -Infinity;
        }
        if (exponent === 0) {
            return Math.fround(mantissa);
        }
        // a mantissa of 2^26 or more is rounded up first, as Batik does (it is an int there)
        const rounded = mantissa >= 67108864 ? mantissa + 1 : mantissa;
        return Math.fround(exponent > 0 ? rounded * SvgPathParser.POWERS_OF_TEN[exponent] : rounded / SvgPathParser.POWERS_OF_TEN[-exponent]);
    }

    /** Moves to the next character; returns its code. */
    private next(): number {
        this.current = this.position < this.text.length ? this.text.charCodeAt(this.position) : SvgPathParser.END;
        this.position++;
        return this.current;
    }

    private skipSpaces(): void {
        while (SvgPathParser.isSpace(this.current)) {
            this.next();
        }
    }

    /** Skips spaces, and one comma with the spaces after it. */
    private skipCommaSpaces(): void {
        this.skipCommaSpacesAndTellComma();
    }

    /** As {@link skipCommaSpaces}; tells whether a comma was skipped (a number must follow it). */
    private skipCommaSpacesAndTellComma(): boolean {
        this.skipSpaces();
        if (this.current !== 44) {
            return false;
        }
        this.next();
        this.skipSpaces();
        return true;
    }

    private unexpected(): SvgPathParseException {
        const where = "at character " + (this.position - 1);
        return new SvgPathParseException(this.current === SvgPathParser.END
            ? "Unexpected end of the path " + where
            : "Unexpected character U+" + ("0000" + this.current.toString(16).toUpperCase()).slice(-4) + " " + where);
    }
}

/** The private builder of the parser: a member of its namespace, so that no global of the page has its name. */
namespace SvgPathParser {
    /**
     * The path of the commands the parser reads: Batik's <code>AWTPathProducer</code> (the commands turned into absolute floats) on the
     * <code>ExtendedGeneralPath</code> it draws on, reduced to what decides the path: a move to is passed to the path only when a drawing
     * command follows it, and an arc is the curves of its <code>Arc2D</code>, appended to the path through its path iterator.
     * Every coordinate is a float, as Java's <code>float</code> fields hold them.
     */
    export class Builder {
        /** The kinds of the last two segments, as ExtendedGeneralPath's <code>types</code> tell them apart where it matters. */
        private static readonly NONE: number = 0;

        private static readonly MOVE: number = 1;

        private static readonly DRAW: number = 2;

        private static readonly CLOSE: number = 3;

        private readonly path: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath(java.awt.geom.PathIterator.WIND_EVEN_ODD);

        private lastKind: number = Builder.NONE;

        private previousKind: number = Builder.NONE;

        /** The last move to, where the current subpath started. */
        private moveX: number = 0;

        private moveY: number = 0;

        /** The current point of the path, and of the producer. */
        private pathX: number = 0;

        private pathY: number = 0;

        private currentX: number = 0;

        private currentY: number = 0;

        /** The control point the smooth curves reflect. */
        private controlX: number = 0;

        private controlY: number = 0;

        public getPath(): java.awt.geom.GeneralPath {
            return this.path;
        }

        public moveTo(relative: boolean, x: number, y: number): void {
            this.currentX = relative ? Math.fround(this.currentX + x) : x;
            this.currentY = relative ? Math.fround(this.currentY + y) : y;
            this.controlX = this.currentX;
            this.controlY = this.currentY;
            this.moveX = this.pathX = this.currentX;
            this.moveY = this.pathY = this.currentY;
            this.record(Builder.MOVE);
        }

        public lineTo(relative: boolean, x: number, y: number): void {
            this.currentX = relative ? Math.fround(this.currentX + x) : x;
            this.currentY = relative ? Math.fround(this.currentY + y) : y;
            this.controlX = this.currentX;
            this.controlY = this.currentY;
            this.drawLine();
        }

        public horizontalLineTo(relative: boolean, x: number): void {
            this.currentX = relative ? Math.fround(this.currentX + x) : x;
            this.controlX = this.currentX;
            this.controlY = this.currentY;
            this.drawLine();
        }

        public verticalLineTo(relative: boolean, y: number): void {
            this.currentY = relative ? Math.fround(this.currentY + y) : y;
            this.controlX = this.currentX;
            this.controlY = this.currentY;
            this.drawLine();
        }

        public cubicTo(relative: boolean, x1: number, y1: number, x2: number, y2: number, x: number, y: number): void {
            const firstX = relative ? Math.fround(this.currentX + x1) : x1;
            const firstY = relative ? Math.fround(this.currentY + y1) : y1;
            this.curveTo(firstX, firstY, relative, x2, y2, x, y);
        }

        public smoothCubicTo(relative: boolean, x2: number, y2: number, x: number, y: number): void {
            const firstX = Math.fround(Math.fround(this.currentX * 2) - this.controlX);
            const firstY = Math.fround(Math.fround(this.currentY * 2) - this.controlY);
            this.curveTo(firstX, firstY, relative, x2, y2, x, y);
        }

        public quadTo(relative: boolean, x1: number, y1: number, x: number, y: number): void {
            const controlX = relative ? Math.fround(this.currentX + x1) : x1;
            const controlY = relative ? Math.fround(this.currentY + y1) : y1;
            this.drawQuad(controlX, controlY, relative, x, y);
        }

        public smoothQuadTo(relative: boolean, x: number, y: number): void {
            const controlX = Math.fround(Math.fround(this.currentX * 2) - this.controlX);
            const controlY = Math.fround(Math.fround(this.currentY * 2) - this.controlY);
            this.drawQuad(controlX, controlY, relative, x, y);
        }

        public arcTo(relative: boolean, rx: number, ry: number, rotation: number, largeArc: boolean, sweep: boolean, x: number, y: number): void {
            this.currentX = relative ? Math.fround(this.currentX + x) : x;
            this.currentY = relative ? Math.fround(this.currentY + y) : y;
            this.controlX = this.currentX;
            this.controlY = this.currentY;
            if (rx === 0 || ry === 0) {
                this.drawLine();
                return;
            }
            this.passMoveTo();
            if (this.pathX === this.currentX && this.pathY === this.currentY) {
                return;
            }
            const arc = Builder.computeArc(this.pathX, this.pathY, rx, ry, rotation, largeArc, sweep, this.currentX, this.currentY);
            this.appendArc(arc, Math.toRadians(rotation));
            this.record(Builder.DRAW);
            this.pathX = this.currentX;
            this.pathY = this.currentY;
        }

        /** Closes the subpath: the current point becomes where it started. */
        public closePath(): void {
            if (this.lastKind === Builder.NONE) {
                // Batik records the close, then dereferences the null current point of a path with no coordinate
                throw new SvgPathParseException("The path closes before it starts: no move to comes first");
            }
            if (this.lastKind !== Builder.CLOSE) {
                if (this.lastKind !== Builder.MOVE) {
                    this.path.closePath();
                }
                this.record(Builder.CLOSE);
                this.pathX = this.moveX;
                this.pathY = this.moveY;
            }
            this.currentX = this.pathX;
            this.currentY = this.pathY;
        }

        private curveTo(firstX: number, firstY: number, relative: boolean, x2: number, y2: number, x: number, y: number): void {
            // the second control point and the end point are read from the current point as it was before the curve
            const secondX = relative ? Math.fround(this.currentX + x2) : x2;
            const secondY = relative ? Math.fround(this.currentY + y2) : y2;
            this.controlX = secondX;
            this.controlY = secondY;
            this.currentX = relative ? Math.fround(this.currentX + x) : x;
            this.currentY = relative ? Math.fround(this.currentY + y) : y;
            this.requireStarted();
            this.passMoveTo();
            this.path.curveTo(firstX, firstY, secondX, secondY, this.currentX, this.currentY);
            this.record(Builder.DRAW);
            this.pathX = this.currentX;
            this.pathY = this.currentY;
        }

        private drawQuad(controlX: number, controlY: number, relative: boolean, x: number, y: number): void {
            this.controlX = controlX;
            this.controlY = controlY;
            this.currentX = relative ? Math.fround(this.currentX + x) : x;
            this.currentY = relative ? Math.fround(this.currentY + y) : y;
            this.requireStarted();
            this.passMoveTo();
            this.path.quadTo(controlX, controlY, this.currentX, this.currentY);
            this.record(Builder.DRAW);
            this.pathX = this.currentX;
            this.pathY = this.currentY;
        }

        /**
         * Appends the arc, turned by <code>theta</code> around its center, to the path joined to it, as Java does with the path iterator of
         * the <code>Arc2D</code> that <code>AffineTransform.getRotateInstance(theta, centerX, centerY)</code> transforms (OpenJDK 21's
         * <code>ArcIterator</code>, the transform's states and <code>Path2D.Float.append(PathIterator, true)</code>): a move to, then a cubic
         * curve for each quarter of the arc at most, computed in doubles, turned in doubles and stored as floats. The move to is dropped when
         * the path ends there. The extent of the arc is under 360 degrees, so Java's four-segment case never comes, and a nonzero extent gives a nonzero curve factor (Java's check of it for zero is dead); a zero or NaN extent has no segment.
         */
        private appendArc(arc: { x: number; y: number; width: number; height: number; start: number; extent: number }, theta: number): void {
            const w = arc.width / 2.0;
            const h = arc.height / 2.0;
            const x = arc.x + w;
            const y = arc.y + h;
            const extent = -arc.extent;
            const segments = Math.ceil(Math.abs(extent) / 90.0) | 0;
            const increment = Math.toRadians(extent / segments);
            const half = increment / 2.0;
            const cv = 1.3333333333333333 * Math.sin(half) / (1.0 + Math.cos(half));
            // AffineTransform.getRotateInstance(theta, x, y): the matrix and which of its terms the transform applies
            let sin = Math.sin(theta);
            let cos = 0.0;
            let shear = true;
            let scale = false;
            if (sin !== 1.0 && sin !== -1.0) {
                cos = Math.cos(theta);
                shear = false;
                scale = true;
                if (cos === 1.0) {
                    sin = 0.0;
                    scale = false;
                } else if (cos === -1.0) {
                    sin = 0.0;
                } else {
                    shear = true;
                }
            }
            const oneMinusCos = 1.0 - cos;
            const translateX = x * oneMinusCos + y * sin;
            const translateY = y * oneMinusCos - x * sin;
            const translate = translateX !== 0.0 || translateY !== 0.0;
            const point = (px: number, py: number): number[] => {
                let tx = px;
                let ty = py;
                if (shear && scale) {
                    tx = cos * px + -sin * py;
                    ty = sin * px + cos * py;
                } else if (shear) {
                    tx = -sin * py;
                    ty = sin * px;
                } else if (scale) {
                    tx = cos * px;
                    ty = cos * py;
                }
                return translate ? [Math.fround(tx + translateX), Math.fround(ty + translateY)] : [Math.fround(tx), Math.fround(ty)];
            };
            const startAngle = -Math.toRadians(arc.start);
            const start = point(x + Math.cos(startAngle) * w, y + Math.sin(startAngle) * h);
            this.connectTo(start[0], start[1]);
            for (let i = 1; i <= segments; i++) {
                let angle = startAngle + increment * (i - 1);
                let c = Math.cos(angle);
                let s = Math.sin(angle);
                const first = point(x + (c - cv * s) * w, y + (s + cv * c) * h);
                angle += increment;
                c = Math.cos(angle);
                s = Math.sin(angle);
                const second = point(x + (c + cv * s) * w, y + (s - cv * c) * h);
                const end = point(x + c * w, y + s * h);
                this.path.curveTo(first[0], first[1], second[0], second[1], end[0], end[1]);
            }
        }

        /** Joins a line to the point, unless the path is empty (then it starts there) or ends there (a close does not count: the line is drawn). */
        private connectTo(x: number, y: number): void {
            const end = this.lastKind === Builder.NONE ? null : this.path.getCurrentPoint();
            if (end == null) {
                this.path.moveTo(x, y);
            } else if (!(this.lastKind === Builder.CLOSE && this.previousKind !== Builder.MOVE) && end.getX() === x && end.getY() === y) {
                return;
            } else {
                this.path.lineTo(x, y);
            }
        }

        /** Draws a line to the current point of the producer. */
        private drawLine(): void {
            this.requireStarted();
            this.passMoveTo();
            this.path.lineTo(this.currentX, this.currentY);
            this.record(Builder.DRAW);
            this.pathX = this.currentX;
            this.pathY = this.currentY;
        }

        private requireStarted(): void {
            if (this.lastKind === Builder.NONE) {
                // Batik's GeneralPath throws an IllegalPathStateException: "missing initial moveto in path definition"
                throw new SvgPathParseException("The path draws before it starts: no move to comes first");
            }
        }

        private record(kind: number): void {
            this.previousKind = this.lastKind;
            this.lastKind = kind;
        }

        /** Hands the path the move to that a drawing command follows (a move to, or a close that came right after one). */
        private passMoveTo(): void {
            if (this.lastKind === Builder.MOVE || (this.lastKind === Builder.CLOSE && this.previousKind === Builder.MOVE)) {
                this.path.moveTo(this.moveX, this.moveY);
            }
        }

        /**
         * The unrotated arc (the fields of Java's <code>Arc2D.Double</code>) of an SVG elliptical arc, as <code>ExtendedGeneralPath.computeArc</code> makes it: the center
         * parametrisation of the SVG specification (appendix F.6), the arithmetic of Batik in doubles.
         */
        private static computeArc(x0: number, y0: number, rx: number, ry: number, rotation: number, largeArc: boolean, sweep: boolean,
                                  x: number, y: number): { x: number; y: number; width: number; height: number; start: number; extent: number } {
            const dx2 = (x0 - x) / 2.0;
            const dy2 = (y0 - y) / 2.0;
            const angle = Math.toRadians(rotation % 360.0);
            const cosAngle = Math.cos(angle);
            const sinAngle = Math.sin(angle);
            const x1 = (cosAngle * dx2 + sinAngle * dy2);
            const y1 = (-sinAngle * dx2 + cosAngle * dy2);
            let radiusX = Math.abs(rx);
            let radiusY = Math.abs(ry);
            let squareX = radiusX * radiusX;
            let squareY = radiusY * radiusY;
            const squareX1 = x1 * x1;
            const squareY1 = y1 * y1;
            // the radii are enlarged when the ellipse is too small to reach the end point
            const radiiCheck = squareX1 / squareX + squareY1 / squareY;
            if (radiiCheck > 0.99999) {
                const radiiScale = Math.sqrt(radiiCheck) * 1.00001;
                radiusX = radiiScale * radiusX;
                radiusY = radiiScale * radiusY;
                squareX = radiusX * radiusX;
                squareY = radiusY * radiusY;
            }
            let sign = (largeArc === sweep) ? -1 : 1;
            // never negative here: the radii were enlarged when the ellipse was too small, and Batik's clamp of it to 0 has no case left
            const squareRoot = ((squareX * squareY) - (squareX * squareY1) - (squareY * squareX1)) / ((squareX * squareY1) + (squareY * squareX1));
            const coefficient = (sign * Math.sqrt(squareRoot));
            const centerX1 = coefficient * ((radiusX * y1) / radiusY);
            const centerY1 = coefficient * -((radiusY * x1) / radiusX);
            const middleX = (x0 + x) / 2.0;
            const middleY = (y0 + y) / 2.0;
            const centerX = middleX + (cosAngle * centerX1 - sinAngle * centerY1);
            const centerY = middleY + (sinAngle * centerX1 + cosAngle * centerY1);
            const ux = (x1 - centerX1) / radiusX;
            const uy = (y1 - centerY1) / radiusY;
            const vx = (-x1 - centerX1) / radiusX;
            const vy = (-y1 - centerY1) / radiusY;
            let norm = Math.sqrt((ux * ux) + (uy * uy));
            let dot = ux;
            sign = (uy < 0) ? -1.0 : 1.0;
            let angleStart = Math.toDegrees(sign * Math.acos(dot / norm));
            norm = Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy));
            dot = ux * vx + uy * vy;
            sign = (ux * vy - uy * vx < 0) ? -1.0 : 1.0;
            let angleExtent = Math.toDegrees(sign * Math.acos(dot / norm));
            if (!sweep && angleExtent > 0) {
                angleExtent -= 360.0;
            } else if (sweep && angleExtent < 0) {
                angleExtent += 360.0;
            }
            angleExtent %= 360.0;
            angleStart %= 360.0;
            return {
                x: centerX - radiusX,
                y: centerY - radiusY,
                width: radiusX * 2.0,
                height: radiusY * 2.0,
                start: -angleStart,
                extent: -angleExtent
            };
        }
    }
}
