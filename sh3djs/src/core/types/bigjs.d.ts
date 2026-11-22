/* Generated from Java with JSweet 2.0.0-rc1 - http://www.jsweet.org */
declare class Big {
    public constructor(value : number);

    public constructor(value : string);

    public constructor(value : Big);

    /**
     * The maximum number of decimal places of the results of operations involving
     * division. It is relevant only to the div and sqrt methods, and the pow
     * method when the exponent is negative.
     * 
     * @default 40
     */
    public DP : number;

    /**
     * The rounding mode used in the above operations and by round, toExponential,
     * toFixed and toPrecision. Default is RoundTowardsNearestAwayFromZero
     * 
     * @default 1
     */
    public RM : RoundingMode;

    /**
     * Returns a Big number whose value is the absolute value, i.e. the magnitude,
     * of this Big number.
     * @return {Big}
     */
    public abs() : Big;

    /**
     * Compare
     * 
     * @returns {Number} 1 = If the value of this Big number is greater than the
     * value of n -1 = If the value of this Big number is less than the
     * value of n 0 = If this Big number and n have the same value
     * @param {number} n
     * @return {number}
     */
    public cmp(n : number) : number;

    /**
     * Returns a Big number whose value is the value of this Big number divided by
     * n.
     * @param {number} n
     * @return {Big}
     */
    public div(n : number) : Big;

    /**
     * Returns true if the value of this Big equals the value of n, otherwise
     * returns false.
     * @param {number} n
     * @return {boolean}
     */
    public eq(n : number) : boolean;

    /**
     * Returns true if the value of this Big is greater than the value of n,
     * otherwise returns false.
     * @param {number} n
     * @return {boolean}
     */
    public gt(n : number) : boolean;

    /**
     * Returns true if the value of this Big is greater than or equal to the value
     * of n, otherwise returns false.
     * @param {number} n
     * @return {boolean}
     */
    public gte(n : number) : boolean;

    /**
     * Returns true if the value of this Big is less than the value of n,
     * otherwise returns false.
     * @param {number} n
     * @return {boolean}
     */
    public lt(n : number) : boolean;

    /**
     * Returns true if the value of this Big is less than or equal to the value of
     * n, otherwise returns false.
     * @param {number} n
     * @return {boolean}
     */
    public lte(n : number) : boolean;

    /**
     * Returns a Big number whose value is the value of this Big number minus n.
     * @param {number} n
     * @return {Big}
     */
    public minus(n : number) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number modulo n,
     * i.e. the integer remainder of dividing this Big number by n. The result
     * will have the same sign as this Big number, and it will match that of
     * Javascript's % operator (within the limits of its precision) and
     * BigDecimal's remainder method.
     * @param {number} n
     * @return {Big}
     */
    public mod(n : number) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number plus n.
     * @param {number} n
     * @return {Big}
     */
    public plus(n : number) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number raised to
     * the power exp. If exp is negative and the result has more fraction digits
     * than is specified by Big.DP, it will be rounded to Big.DP decimal places
     * using rounding mode Big.RM.
     * 
     * @param {number} exp
     * integer, -1e+6 to 1e+6 inclusive
     * @return {Big}
     */
    public pow(exp : number) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number rounded to
     * a whole number.
     * @return {Big}
     */
    public round() : Big;

    /**
     * Returns a Big number whose value is the value of this Big number rounded
     * using rounding mode rm to a maximum of dp decimal places.
     * 
     * @param {number} dp
     * Number of decimal places (0 to 1e+6 inclusive). If dp is omitted
     * or is null or undefined, the return value is n rounded to a whole
     * number.
     * @return {Big}
     */
    public round(dp : number) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number rounded
     * using rounding mode rm to a maximum of dp decimal places.
     * 
     * @param {number} dp
     * Number of decimal places (0 to 1e+6 inclusive). If dp is omitted
     * or is null or undefined, the return value is n rounded to a whole
     * number.
     * @param {RoundingMode} rm
     * Rounding mode. If rm is omitted or is null or undefined, the
     * current Big.RM setting is used.
     * @return {Big}
     */
    public round(dp : number, rm : RoundingMode) : Big;

    /**
     * Returns a Big number whose value is the square root of this Big number.
     * @return {Big}
     */
    public sqrt() : Big;

    /**
     * Returns a Big number whose value is the value of this Big number times n.
     * @param {number} n
     * @return {Big}
     */
    public times(n : number) : Big;

    /**
     * Returns a string representing the value of this Big number in exponential
     * notation to a fixed number of decimal places dp.
     * @return {string}
     */
    public toExponential() : string;

    /**
     * Returns a string representing the value of this Big number in exponential
     * notation to a fixed number of decimal places dp.
     * 
     * @param {number} dp
     * Number of decimal places (0 to 1e+6 inclusive). If dp is omitted,
     * or is null or undefined, the number of digits after the decimal
     * point defaults to the minimum number of digits necessary to
     * represent the value exactly.
     * @return {string}
     */
    public toExponential(dp : number) : string;

    /**
     * Returns a string representing the value of this Big number in normal
     * notation to a fixed number of decimal places dp.
     * @return {string}
     */
    public toFixed() : string;

    /**
     * Returns a string representing the value of this Big number in normal
     * notation to a fixed number of decimal places dp.
     * 
     * @param {number} dp
     * Number of decimal places (0 to 1e+6 inclusive). If dp is omitted,
     * or is null or undefined, then the return value is simply the value
     * in normal notation. This is also unlike Number.prototype.toFixed,
     * which returns the value to zero decimal places.
     * @return {string}
     */
    public toFixed(dp : number) : string;

    /**
     * Returns a string representing the value of this Big number to the specified
     * number of significant digits sd.
     * @return {string}
     */
    public toPrecision() : string;

    /**
     * Returns a string representing the value of this Big number to the specified
     * number of significant digits sd.
     * 
     * @param {number} sd
     * significant digits. If sd is omitted, or is null or undefined,
     * then the return value is the same as .toString().
     * @return {string}
     */
    public toPrecision(sd : number) : string;

    /**
     * Returns a string representing the value of this Big number.
     * @return {string}
     */
    public toString() : string;

    /**
     * As toString.
     * @return {string}
     */
    public valueOf() : string;

    /**
     * As toString.
     * @return {string}
     */
    public toJSON() : string;

    /**
     * coefficient (significand)
     */
    public c : number[];

    /**
     * exponent (Integer, -1e+6 to 1e+6 inclusive)
     */
    public e : number;

    /**
     * sign (-1 or 1)
     */
    public s : number;

    /**
     * Compare
     * 
     * @returns {Number} 1 = If the value of this Big number is greater than the
     * value of n -1 = If the value of this Big number is less than the
     * value of n 0 = If this Big number and n have the same value
     * @param {Big} n
     * @return {number}
     */
    public cmp(n : Big) : number;

    /**
     * Compare
     * 
     * @returns {Number} 1 = If the value of this Big number is greater than the
     * value of n -1 = If the value of this Big number is less than the
     * value of n 0 = If this Big number and n have the same value
     * @param {string} n
     * @return {number}
     */
    public cmp(n : string) : number;

    /**
     * Returns a Big number whose value is the value of this Big number divided by
     * n.
     * @param {string} n
     * @return {Big}
     */
    public div(n : string) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number divided by
     * n.
     * @param {Big} n
     * @return {Big}
     */
    public div(n : Big) : Big;

    /**
     * Returns true if the value of this Big equals the value of n, otherwise
     * returns false.
     * @param {Big} n
     * @return {boolean}
     */
    public eq(n : Big) : boolean;

    /**
     * Returns true if the value of this Big equals the value of n, otherwise
     * returns false.
     * @param {string} n
     * @return {boolean}
     */
    public eq(n : string) : boolean;

    /**
     * Returns true if the value of this Big is greater than the value of n,
     * otherwise returns false.
     * @param {Big} n
     * @return {boolean}
     */
    public gt(n : Big) : boolean;

    /**
     * Returns true if the value of this Big is greater than the value of n,
     * otherwise returns false.
     * @param {string} n
     * @return {boolean}
     */
    public gt(n : string) : boolean;

    /**
     * Returns true if the value of this Big is greater than or equal to the value
     * of n, otherwise returns false.
     * @param {Big} n
     * @return {boolean}
     */
    public gte(n : Big) : boolean;

    /**
     * Returns true if the value of this Big is greater than or equal to the value
     * of n, otherwise returns false.
     * @param {string} n
     * @return {boolean}
     */
    public gte(n : string) : boolean;

    /**
     * Returns true if the value of this Big is less than the value of n,
     * otherwise returns false.
     * @param {Big} n
     * @return {boolean}
     */
    public lt(n : Big) : boolean;

    /**
     * Returns true if the value of this Big is less than the value of n,
     * otherwise returns false.
     * @param {string} n
     * @return {boolean}
     */
    public lt(n : string) : boolean;

    /**
     * Returns true if the value of this Big is less than or equal to the value of
     * n, otherwise returns false.
     * @param {Big} n
     * @return {boolean}
     */
    public lte(n : Big) : boolean;

    /**
     * Returns true if the value of this Big is less than or equal to the value of
     * n, otherwise returns false.
     * @param {string} n
     * @return {boolean}
     */
    public lte(n : string) : boolean;

    /**
     * Returns a Big number whose value is the value of this Big number minus n.
     * @param {Big} n
     * @return {Big}
     */
    public minus(n : Big) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number minus n.
     * @param {string} n
     * @return {Big}
     */
    public minus(n : string) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number modulo n,
     * i.e. the integer remainder of dividing this Big number by n. The result
     * will have the same sign as this Big number, and it will match that of
     * Javascript's % operator (within the limits of its precision) and
     * BigDecimal's remainder method.
     * @param {Big} n
     * @return {Big}
     */
    public mod(n : Big) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number modulo n,
     * i.e. the integer remainder of dividing this Big number by n. The result
     * will have the same sign as this Big number, and it will match that of
     * Javascript's % operator (within the limits of its precision) and
     * BigDecimal's remainder method.
     * @param {string} n
     * @return {Big}
     */
    public mod(n : string) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number plus n.
     * @param {string} n
     * @return {Big}
     */
    public plus(n : string) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number plus n.
     * @param {Big} n
     * @return {Big}
     */
    public plus(n : Big) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number times n.
     * @param {Big} n
     * @return {Big}
     */
    public times(n : Big) : Big;

    /**
     * Returns a Big number whose value is the value of this Big number times n.
     * @param {string} n
     * @return {Big}
     */
    public times(n : string) : Big;
}

declare enum RoundingMode {
    RoundTowardsZero, RoundTowardsNearestAwayFromZero, RoundTowardsNearestTowardsEven, RoundAwayFromZero
}



declare module "big.js";
