/*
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

// Various classes of OpenJDK 8 translated to Javascript

/**
 * Format is a base class for formatting locale-sensitive
 * information such as dates, messages, and numbers.
 * Adapted from java.text.Format.
 * @constructor
 * @ignore
 */
function Format() {
}

Format.prototype.format = function(object) {
  return "" + object;
}

/**
 * Returns the object parsed from the given string and updates optional parse position.
 * @param {string} string
 * @param {ParsePosition} [parsePosition]
 * @return the parsed object or if the string can't be parsed, <code>null</code> when position is given
 *              or throws a ParseError if position isn't given
 */
Format.prototype.parseObject = function(string, position) {
  var exactParsing = position === undefined;
  if (position === undefined) {
    position = new ParsePosition(0);
  }
  var value = this.parse(string, position);
  if (exactParsing && position.getIndex() !== string.length) {
    throw new ParseError(string, position.getIndex());
  }
  return value;
}

/**
 * Returns the date or number parsed from the given string and updates optional parse position.
 * @param {string} string a date or number with English notation
 * @param {ParsePosition} [parsePosition]
 * @return the parsed date or number or if the string can't be parsed, <code>null</code> when position is given
 *              or throws a ParseError if position isn't given
 */
Format.prototype.parse = function(string, position) {
  var s = position === undefined
      ? string
      : string.substring(position.getIndex());
  var value = Date.parse(s);
  if (isNaN(value)) {
    value = parseInt(s);
    if (isNaN(value)) {
      value = parseFloat(s);
      if (isNaN(value)) {
        if (position === undefined) {
          throw new ParseError(s, 0);
        } else {
          return null;
        }
      }
    }
  }
  if (position !== undefined) {
    position.setIndex(string.length);
  }
  return value;
}

Format.prototype.clone = function() {
  var clone = Object.create(this);
  for (var attribute in this) {
    if (this.hasOwnProperty(attribute)) {
      clone[attribute] = this[attribute];
    }
  }
  return clone;
}

/**
 * Parse position used to track current parsing position.
 * Adapted from java.text.ParsePosition.
 * @constructor
 * @ignore
 */
function ParsePosition(index) {
  this.index = index;
  this.errorIndex = -1;
}

ParsePosition.prototype.getIndex = function() {
  return this.index;
}

ParsePosition.prototype.setIndex = function(index) {
  this.index = index;
}

ParsePosition.prototype.getErrorIndex = function() {
  return this.errorIndex;
}

ParsePosition.prototype.setErrorIndex = function(errorIndex) {
  this.errorIndex = errorIndex;
}


/**
 * A format for numbers.
 * Inspired by java.text.NumberFormat
 * @param {string} [pattern] partial support of pattern defined at https://docs.oracle.com/javase/7/docs/api/java/text/DecimalFormat.html
 * @constructor
 * @extends Format
 * @private
 * @ignore
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
function NumberFormat() {
  Format.call(this);

  this.groupingUsed = false;
  this.minimumFractionDigits = 0;
  this.maximumFractionDigits = 2;

}
NumberFormat.prototype = Object.create(Format.prototype);
NumberFormat.prototype.constructor = NumberFormat;

NumberFormat.prototype.setGroupingUsed = function(groupingUsed) {
  this.groupingUsed = groupingUsed;
}

NumberFormat.prototype.isGroupingUsed = function() {
  return this.groupingUsed;
}

NumberFormat.prototype.setMinimumFractionDigits = function(minimumFractionDigits) {
  this.minimumFractionDigits = minimumFractionDigits;
}

NumberFormat.prototype.getMinimumFractionDigits = function() {
  return this.minimumFractionDigits;
}

NumberFormat.prototype.setMaximumFractionDigits = function(maximumFractionDigits) {
  this.maximumFractionDigits = maximumFractionDigits;
}

NumberFormat.prototype.getMaximumFractionDigits = function() {
  return this.maximumFractionDigits;
}

/**
 * @return {NumberFormat}
 */
NumberFormat.getIntegerInstance = function() {
  return new IntegerFormat();
}

/**
 * @return {NumberFormat}
 */
NumberFormat.getCurrencyInstance = function() {
  return new CurrencyFormat();
}

/**
 * A format for decimal numbers.
 * Inspired by java.text.DecimalFormat
 * @param {string} [pattern] partial support of pattern defined at https://docs.oracle.com/javase/7/docs/api/java/text/DecimalFormat.html
 * @constructor
 * @extends NumberFormat
 * @ignore
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
function DecimalFormat(pattern) {
  NumberFormat.call(this);
  this.checkLocaleChange();

  var minimumFractionDigits = 0;
  var maximumFractionDigits = 2;
  if (pattern !== undefined && pattern.trim() != "") {
    var patternParts = pattern.split(";");

    var fractionDigitsMatch = patternParts[0].match(/[.]([0]+)([#]*)/);
    if (fractionDigitsMatch == null) {
      minimumFractionDigits = 0;
      fractionDigitsMatch = patternParts[0].match(/[.]([#]*)/);
      if (fractionDigitsMatch == null) {
        maximumFractionDigits = 0;
      } else if (fractionDigitsMatch.length > 1) {
        maximumFractionDigits = fractionDigitsMatch[1].length;
      }
    } else if (fractionDigitsMatch.length > 1) {
      minimumFractionDigits = fractionDigitsMatch[1].length;
      if (fractionDigitsMatch.length > 2 && fractionDigitsMatch[2].length > 0) {
        maximumFractionDigits = minimumFractionDigits + fractionDigitsMatch[2].length;
      }
    }

    if (patternParts.length > 1) {
      var part = patternParts[0].trim();
      this.positivePrefix = part.substring(0, Math.min(part.indexOf('#'), part.indexOf('0')));
      part = patternParts[1].trim();
      this.negativePrefix = part.substring(0, Math.min(part.indexOf('#'), part.indexOf('0')));
    } else {
      var part = patternParts[0].trim();
      this.positivePrefix = this.negativePrefix = part.substring(0, Math.min(part.indexOf('#'), part.indexOf('0')));
    }
  }

  if (maximumFractionDigits < minimumFractionDigits) {
    maximumFractionDigits = minimumFractionDigits;
  }

  this.setMinimumFractionDigits(minimumFractionDigits);
  this.setMaximumFractionDigits(maximumFractionDigits);
}
DecimalFormat.prototype = Object.create(NumberFormat.prototype);
DecimalFormat.prototype.constructor = DecimalFormat;

/**
 * @param {number} number
 * @return {string}
 */
DecimalFormat.prototype.format = function(number) {
  if (number == null) {
    return '';
  }
  this.checkLocaleChange();

  var formattedNumber = toLocaleStringUniversal(number, this.groupingSeparator, this.isGroupingUsed(), this.decimalSeparator, {
      minimumFractionDigits: this.getMinimumFractionDigits(),
      maximumFractionDigits: this.getMaximumFractionDigits(),
      positivePrefix: this.positivePrefix,
      negativePrefix: this.negativePrefix,
    });
  return formattedNumber;
}

/**
 * @return {number}
 */
DecimalFormat.prototype.parse = function(text, parsePosition) {
  this.checkLocaleChange();
  var number = parseLocalizedNumber(text, parsePosition, {
      decimalSeparator: this.decimalSeparator,
      positivePrefix: this.positivePrefix,
      negativePrefix: this.negativePrefix
    });
  if (number === null) {
    return null;
  } else {
    return number;
  }
}

/**
 * @private
 */
DecimalFormat.prototype.checkLocaleChange = function() {
  // Instantiate format if locale changed
  if (Locales.getDefault() != this.formatLocale) {
    this.formatLocale = Locales.getDefault();
    this.decimalSeparator = this.formatLocale.match(/(bg|cs|de|el|es|fi|fr|hu|in|it|nl|pl|pt|ru|sl|sr|sv|uk|vi)(_\w\w)?/)
        ? ","
        : this.formatLocale.match(/(ar)(_\w\w)?/)
            ? "٫"
            : ".";
    this.groupingSeparator = this.formatLocale.match(/(bg|cs|fi|fr|hu|pl|ru|sv|uk)(_\w\w)?/)
        ? "\u00a0"
        : this.formatLocale.match(/(de|el|es|in|it|nl|pt|sl|sr|vi)(_\w\w)?/)
            ? "."
            : this.formatLocale.match(/(ar)(_\w\w)?/)
                ? "٬"
                : ",";
  }
}

/**
 * Returns <code>toLocaleString</code> fixed for environments where <code>options</code>
 * are not supported (mainly Safari 8/9).
 * @param {number} number
 * @param {string} groupingSeparator
 * @param {boolean} groupingUsed
 * @param {string} decimalSeparator
 * @param {Object} options
 * @ignore
 */
function toLocaleStringUniversal(number, groupingSeparator, groupingUsed, decimalSeparator, options) {
  if (options.minimumFractionDigits === 0) {
    delete options.minimumFractionDigits;
  }

  var formattedNumber = number.toLocaleString("en", options);
  var decimalSeparatorIndex = formattedNumber.indexOf('.');
  if (decimalSeparatorIndex === -1) {
    decimalSeparatorIndex = formattedNumber.length;
  }

  if (options.maximumFractionDigits === 0) {
    if (decimalSeparatorIndex < formattedNumber.length) {
      // Remove last decimals
      formattedNumber = Math.round(number).toString();
      decimalSeparatorIndex = formattedNumber.length;
    }
  } else if (options.maximumFractionDigits < formattedNumber.length - decimalSeparatorIndex - 1) {
    // Limit decimals to the required maximum using an integer with the right number of digits
    formattedNumber = Math.round(number * Math.pow(10, options.maximumFractionDigits)).toString();
    if (Math.abs(number) < 1) {
      formattedNumber = number > 0
          ? '0.' + formattedNumber
          : '-0.' + formattedNumber.substring(1);
    } else {
      formattedNumber = formattedNumber.substring(0, decimalSeparatorIndex) + '.' + formattedNumber.substring(decimalSeparatorIndex);
    }
  }

  // Add a decimal separator if needed followed by the required number of zeros
  if (options.minimumFractionDigits > 0) {
    if (decimalSeparatorIndex === formattedNumber.length) {
      formattedNumber += '.';
    }
    while (options.minimumFractionDigits > formattedNumber.length - decimalSeparatorIndex - 1) {
      formattedNumber += '0';
    }
  }

  if (decimalSeparatorIndex > 3) {
    if (formattedNumber.indexOf(',') === -1) {
      if (groupingUsed) {
        // Add missing grouping separator
        for (var groupingSeparatorIndex = decimalSeparatorIndex - 3; groupingSeparatorIndex > (number > 0 ? 0 : 1); groupingSeparatorIndex -= 3) {
          formattedNumber = formattedNumber.substring(0, groupingSeparatorIndex) + ',' + formattedNumber.substring(groupingSeparatorIndex);
          decimalSeparatorIndex++;
        }
      }
    } else if (!groupingUsed) {
      // Remove grouping separator
      formattedNumber = formattedNumber.replace(/\,/g, "");
    }
  }

  formattedNumber = formattedNumber.replace(".", "#");
  if (groupingUsed) {
    formattedNumber = formattedNumber.replace(/\,/g, groupingSeparator);
  }
  formattedNumber = formattedNumber.replace("#", decimalSeparator);
  if (options.negativePrefix && options.negativePrefix.length > 0) {
    formattedNumber = formattedNumber.replace("-", options.negativePrefix);
  }
  if (number > 0 && options.positivePrefix && options.positivePrefix.length > 0) {
    formattedNumber = options.positivePrefix + formattedNumber;
  }
  return formattedNumber;
}

/**
 * Returns the number parsed from the given string and updates parse position.
 * @param {string} string
 * @param {ParsePosition} parsePosition
 * @param { { decimalSeparator?: string, positivePrefix?: string, negativePrefix?: string } } options
 *  - decimalSeparator: if omitted the string only integer is parsed
 *  - positivePrefix: optionally specify a prefix before positive numbers which should be ignored for parsing (default: '')
 *  - negativePrefix: optionally specify a prefix before negative numbers which should be ignored for parsing (default: '')
 * @return {number} the parsed number or <code>null</code> if the string can't be parsed
 * @ignore
 */
function parseLocalizedNumber(string, parsePosition, options) {
  var integer = options.decimalSeparator === undefined;
  var decimalSeparator = options.decimalSeparator;
  var positivePrefix = options.positivePrefix ? options.positivePrefix : "";
  var negativePrefix = options.negativePrefix ? options.negativePrefix : "";

  string = string.substring(parsePosition.getIndex(), string.length);

  if (positivePrefix.length > 0 && string.indexOf(positivePrefix) === 0) {
    string = string.substring(positivePrefix.length);
  } else if (negativePrefix.length > 0 && string.indexOf(negativePrefix) === 0) {
    string = string.replace(negativePrefix, "-");
  }

  var numberRegExp = integer
      ? /\d+/g
      : new RegExp("^\\-?"
            + "((\\d+\\" + decimalSeparator + "?\\d*)"
            + "|(\\" + decimalSeparator + "\\d+))", "g"); // Same as /^\-?((\d+\.?\d*)|(\.\d+))/g
  if (numberRegExp.test(string)
      && numberRegExp.lastIndex > 0) {
    string = string.substring(0, numberRegExp.lastIndex);
    var number = integer
        ? parseInt(string)
        : parseFloat(string.replace(decimalSeparator, "."));
    parsePosition.setIndex(parsePosition.getIndex() + numberRegExp.lastIndex);
    return number;
  } else {
    return null;
  }
}

/**
 * A format for integer numbers.
 * @constructor
 * @extends NumberFormat
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 * @ignore
 */
function IntegerFormat() {
  NumberFormat.call(this);
}
IntegerFormat.prototype = Object.create(NumberFormat.prototype);
IntegerFormat.prototype.constructor = IntegerFormat;

/**
 * @param {number} number
 * @return {string}
 */
IntegerFormat.prototype.format = function(number) {
  if (number == null) {
    return '';
  }
  return toLocaleStringUniversal(number, "", false, "", {maximumFractionDigits: 0});
}

/**
 * @return {number}
 */
IntegerFormat.prototype.parse = function(text, parsePosition) {
  return parseLocalizedNumber(text, parsePosition, {}); // No decimal separator to parse integer
}


/**
 * A format for prices.
 * @constructor
 * @extends DecimalFormat
 * @author Emmanuel Puybaret
 * @ignore
 */
function CurrencyFormat() {
  DecimalFormat.call(this);
  this.currency = "USD";
  this.setGroupingUsed(true);
}
CurrencyFormat.prototype = Object.create(DecimalFormat.prototype);
CurrencyFormat.prototype.constructor = CurrencyFormat;

/**
 * @param {number} number
 * @return {string}
 */
CurrencyFormat.prototype.format = function(number) {
  try {
    var priceFormat = new Intl.NumberFormat(Locales.getDefault().replace('_', '-'), {
        style: "currency",
        currency: this.currency});
    return priceFormat.format(number);
  } catch(ex) {
    // the fraction digits of Java's Currency; an unknown code and a pseudo-currency (-1: XAU, XXX), which Intl and a DecimalFormat show with the usual two, take two
    var fractionDigits;
    try {
      fractionDigits = Currency.getInstance(this.currency).getDefaultFractionDigits();
    } catch (ex) {
      fractionDigits = -1;
    }
    if (fractionDigits < 0) {
      fractionDigits = 2;
    }
    this.setMinimumFractionDigits(fractionDigits);
    this.setMaximumFractionDigits(fractionDigits);
    var price = DecimalFormat.prototype.format.call(this, number);

    var formatLocale = Locales.getDefault();
    if (formatLocale === null || formatLocale.indexOf("en") == 0) {
      price = this.currency + price;
    } else {
      price += " " + this.currency;
    }
    return price;
  }
}

/**
 * @param {string} currency
 */
CurrencyFormat.prototype.setCurrency = function(currency) {
  this.currency = currency;
}

/**
 * @return {string}
 */
CurrencyFormat.prototype.getCurrency = function() {
  return this.currency;
}

