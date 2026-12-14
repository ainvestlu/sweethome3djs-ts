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
 * Collator class: the collator of the default locale, at the strengths PRIMARY, SECONDARY and TERTIARY, on the browser's
 * <code>Intl.Collator</code> (sensitivities "base", "accent" and "variant"). It gives OpenJDK 21's order for letters, accents
 * and case (tests/unit/core/Collator.test.mjs), not for every text: Java's RuleBasedCollator has its own table, which ignores
 * spaces and hyphens at PRIMARY, orders letters it does not know after the others, and takes ß for ss and Œ for oe at
 * SECONDARY, where the browser's collator does not (docs/FORK.md, "Findings left unfixed").
 * Adapted from java.text.Collator
 * @class
 * @ignore
 */
var Collator = {}

/**
 * The strength at which only the letters count: a, A and á are equal.
 * Adapted from java.text.Collator.PRIMARY
 */
Collator.PRIMARY = 0;

/**
 * The strength at which the letters and their accents count: a and A are equal, á differs.
 * Adapted from java.text.Collator.SECONDARY
 */
Collator.SECONDARY = 1;

/**
 * The strength at which the letters, their accents and their case count, the strength of a new collator.
 * Adapted from java.text.Collator.TERTIARY
 */
Collator.TERTIARY = 2;

/**
 * Java's IDENTICAL strength, which this bridge does not take: <code>setStrength(Collator.IDENTICAL)</code> throws
 * UnsupportedOperationException (no caller of the core uses it; Java accepts it).
 * Adapted from java.text.Collator.IDENTICAL
 * @private
 */
Collator.IDENTICAL = 3;

/**
 * The Intl.Collator of each strength, made at its first use.
 * @private
 */
Collator.intlCollators = [];

/**
 * Returns -1, 0 or 1 as <code>source</code> sorts before, with or after <code>target</code> at <code>strength</code>. A null string
 * throws a TypeError, as RuleBasedCollator.compare throws a NullPointerException.
 * @private
 */
Collator.compareAt = function(source, target, strength) {
  if (source == null || target == null) {
    throw new TypeError("Collator.compare: a null string");
  }
  var collator = Collator.intlCollators[strength];
  if (collator === undefined) {
    collator = new Intl.Collator(undefined, { sensitivity: ["base", "accent", "variant"] [strength] });
    Collator.intlCollators[strength] = collator;
  }
  var result = collator.compare(source, target);
  return result < 0 ? -1 : (result > 0 ? 1 : 0);
}

/**
 * Returns a new collator of the default locale at its default strength, TERTIARY (letters, accents and case count):
 * <code>compare(source, target)</code> returns -1, 0 or 1 and <code>equals(source, target)</code> whether it returns 0, at the
 * strength <code>setStrength</code> sets (PRIMARY, SECONDARY or TERTIARY; Java's IDENTICAL is not bridged), and
 * <code>getCollationKey(source)</code> returns the key of <code>source</code> at that strength, or null for a null source. A null
 * string given to <code>compare</code> or <code>equals</code> throws a TypeError, as RuleBasedCollator.compare throws a
 * NullPointerException.
 * Adapted from java.text.Collator.getInstance(), compare(String, String), equals(String, String), getStrength(), setStrength(int)
 * and getCollationKey(String)
 * @return {{compare: function(string, string): number, equals: function(string, string): boolean, getStrength: function(): number,
 *           setStrength: function(number), getCollationKey: function(string): Collator.CollationKey}}
 */
Collator.getInstance = function() {
  var strength = Collator.TERTIARY;
  return {
    compare: function(source, target) {
      return Collator.compareAt(source, target, strength);
    },
    equals: function(source, target) {
      return Collator.compareAt(source, target, strength) === 0;
    },
    getStrength: function() {
      return strength;
    },
    setStrength: function(newStrength) {
      if (newStrength === Collator.IDENTICAL) {
        throw new UnsupportedOperationError("Collator.IDENTICAL is not bridged");
      } else if (newStrength !== Collator.PRIMARY && newStrength !== Collator.SECONDARY && newStrength !== Collator.TERTIARY) {
        throw new IllegalArgumentError("Incorrect comparison level.");
      }
      strength = newStrength;
    },
    getCollationKey: function(source) {
      return source == null ? null : new Collator.CollationKey(source, strength);
    }
  };
}

/**
 * Creates the collation key of <code>source</code> at <code>strength</code>, made by a collator's <code>getCollationKey</code>.
 * Adapted from java.text.CollationKey (RuleBasedCollationKey)
 * @constructor
 * @private
 */
Collator.CollationKey = function(source, strength) {
  this.source = source;
  this.strength = strength;
}

/**
 * Returns -1, 0 or 1 as the string of this key sorts before, with or after the one of <code>target</code>, at the strength this key
 * was made at. A null target throws a TypeError, as Java's NullPointerException. Two keys made at different strengths are compared
 * at this key's strength, which is not Java's: Java compares the two raw keys (a PRIMARY key of "e" sorts before a TERTIARY key of
 * "e"), and no caller of the core compares such keys.
 * Adapted from java.text.CollationKey.compareTo(CollationKey)
 * @param {Collator.CollationKey} target
 * @return {number}
 */
Collator.CollationKey.prototype.compareTo = function(target) {
  if (target == null) {
    throw new TypeError('Cannot read field "key" because "target" is null');
  }
  return Collator.compareAt(this.source, target.source, this.strength);
}

/**
 * Returns the bytes of a PRIMARY key: the letters of its string without accents (NFD less the combining marks U+0300 to U+036F),
 * lower-cased, 2 bytes per UTF-16 unit, then 4 bytes 0, where a criterion's key less its last 4 bytes is a part of a name's key
 * when the criterion is, case and accents apart, a part of the name. The bytes are not Java's collation weights: only what PRIMARY
 * guarantees is relied on (docs/FORK.md, defect 1). A key of another strength throws UnsupportedOperationException.
 * Adapted from java.text.CollationKey.toByteArray()
 * @return {number[]}
 */
Collator.CollationKey.prototype.toByteArray = function() {
  if (this.strength !== Collator.PRIMARY) {
    throw new UnsupportedOperationError("Only the bytes of a PRIMARY collation key are bridged");
  }
  var primary = this.source.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  var bytes = [];
  for (var i = 0; i < primary.length; i++) {
    bytes.push(primary.charCodeAt(i) >> 8, primary.charCodeAt(i) & 255);
  }
  bytes.push(0, 0, 0, 0);
  return bytes;
}

/**
 * Creates a TimeZone instance: a zone of the browser's zone data (<code>format</code>, an Intl.DateTimeFormat of the zone)
 * or, when <code>format</code> is null, the fixed offset <code>fixedOffset</code> in milliseconds. Use TimeZone.getTimeZone.
 * The zone never depends on the browser's own zone. Java's zone data and the browser's (ICU) may differ (docs/FORK.md, "The zone
 * bridge").
 * Adapted from java.util.TimeZone, sun.util.calendar.ZoneInfo and java.util.GregorianCalendar.computeTime
 * @param {string} id
 * @param {Intl.DateTimeFormat} format
 * @param {number} fixedOffset
 * @constructor
 * @ignore
 */
function TimeZone(id, format, fixedOffset) {
  this.id = id;
  this.format = format;
  this.fixedOffset = fixedOffset;
}

/**
 * The ids OpenJDK 21 knows (21.0.13, tzdb 2026e: TimeZone.getAvailableIDs(), which holds every id of sun.util.calendar.ZoneInfoFile,
 * its aliases and old three-letter mappings included), grouped by their area, in Java's spelling. Java knows an id only in this
 * spelling and case; the browser's zone data reads ids in any case and knows some Java does not (US/Pacific-New), so the bridge
 * asks the browser only for these.
 * @private
 */
TimeZone.JAVA_IDS = {
  "": "ACT AET AGT ART AST BET BST CAT CET CNT CST CST6CDT CTT Cuba EAT ECT EET EST EST5EDT Egypt Eire GB GB-Eire GMT "
      + "GMT0 Greenwich HST Hongkong IET IST Iceland Iran Israel JST Jamaica Japan Kwajalein Libya MET MIT MST MST7MDT "
      + "NET NST NZ NZ-CHAT Navajo PLT PNT PRC PRT PST PST8PDT Poland Portugal ROK SST Singapore Turkey UCT UTC "
      + "Universal VST W-SU WET Zulu",
  "Africa/": "Abidjan Accra Addis_Ababa Algiers Asmara Asmera Bamako Bangui Banjul Bissau Blantyre Brazzaville Bujumbura "
      + "Cairo Casablanca Ceuta Conakry Dakar Dar_es_Salaam Djibouti Douala El_Aaiun Freetown Gaborone Harare "
      + "Johannesburg Juba Kampala Khartoum Kigali Kinshasa Lagos Libreville Lome Luanda Lubumbashi Lusaka Malabo "
      + "Maputo Maseru Mbabane Mogadishu Monrovia Nairobi Ndjamena Niamey Nouakchott Ouagadougou Porto-Novo Sao_Tome "
      + "Timbuktu Tripoli Tunis Windhoek",
  "America/": "Adak Anchorage Anguilla Antigua Araguaina Argentina/Buenos_Aires Argentina/Catamarca Argentina/ComodRivadavia "
      + "Argentina/Cordoba Argentina/Jujuy Argentina/La_Rioja Argentina/Mendoza Argentina/Rio_Gallegos Argentina/Salta "
      + "Argentina/San_Juan Argentina/San_Luis Argentina/Tucuman Argentina/Ushuaia Aruba Asuncion Atikokan Atka Bahia "
      + "Bahia_Banderas Barbados Belem Belize Blanc-Sablon Boa_Vista Bogota Boise Buenos_Aires Cambridge_Bay "
      + "Campo_Grande Cancun Caracas Catamarca Cayenne Cayman Chicago Chihuahua Ciudad_Juarez Coral_Harbour Cordoba "
      + "Costa_Rica Coyhaique Creston Cuiaba Curacao Danmarkshavn Dawson Dawson_Creek Denver Detroit Dominica Edmonton "
      + "Eirunepe El_Salvador Ensenada Fort_Nelson Fort_Wayne Fortaleza Glace_Bay Godthab Goose_Bay Grand_Turk Grenada "
      + "Guadeloupe Guatemala Guayaquil Guyana Halifax Havana Hermosillo Indiana/Indianapolis Indiana/Knox "
      + "Indiana/Marengo Indiana/Petersburg Indiana/Tell_City Indiana/Vevay Indiana/Vincennes Indiana/Winamac "
      + "Indianapolis Inuvik Iqaluit Jamaica Jujuy Juneau Kentucky/Louisville Kentucky/Monticello Knox_IN Kralendijk "
      + "La_Paz Lima Los_Angeles Louisville Lower_Princes Maceio Managua Manaus Marigot Martinique Matamoros Mazatlan "
      + "Mendoza Menominee Merida Metlakatla Mexico_City Miquelon Moncton Monterrey Montevideo Montreal Montserrat "
      + "Nassau New_York Nipigon Nome Noronha North_Dakota/Beulah North_Dakota/Center North_Dakota/New_Salem Nuuk "
      + "Ojinaga Panama Pangnirtung Paramaribo Phoenix Port-au-Prince Port_of_Spain Porto_Acre Porto_Velho Puerto_Rico "
      + "Punta_Arenas Rainy_River Rankin_Inlet Recife Regina Resolute Rio_Branco Rosario Santa_Isabel Santarem Santiago "
      + "Santo_Domingo Sao_Paulo Scoresbysund Shiprock Sitka St_Barthelemy St_Johns St_Kitts St_Lucia St_Thomas "
      + "St_Vincent Swift_Current Tegucigalpa Thule Thunder_Bay Tijuana Toronto Tortola Vancouver Virgin Whitehorse "
      + "Winnipeg Yakutat Yellowknife",
  "Antarctica/": "Casey Davis DumontDUrville Macquarie Mawson McMurdo Palmer Rothera South_Pole Syowa Troll Vostok",
  "Arctic/": "Longyearbyen",
  "Asia/": "Aden Almaty Amman Anadyr Aqtau Aqtobe Ashgabat Ashkhabad Atyrau Baghdad Bahrain Baku Bangkok Barnaul Beirut "
      + "Bishkek Brunei Calcutta Chita Choibalsan Chongqing Chungking Colombo Dacca Damascus Dhaka Dili Dubai Dushanbe "
      + "Famagusta Gaza Harbin Hebron Ho_Chi_Minh Hong_Kong Hovd Irkutsk Istanbul Jakarta Jayapura Jerusalem Kabul "
      + "Kamchatka Karachi Kashgar Kathmandu Katmandu Khandyga Kolkata Krasnoyarsk Kuala_Lumpur Kuching Kuwait Macao "
      + "Macau Magadan Makassar Manila Muscat Nicosia Novokuznetsk Novosibirsk Omsk Oral Phnom_Penh Pontianak Pyongyang "
      + "Qatar Qostanay Qyzylorda Rangoon Riyadh Saigon Sakhalin Samarkand Seoul Shanghai Singapore Srednekolymsk "
      + "Taipei Tashkent Tbilisi Tehran Tel_Aviv Thimbu Thimphu Tokyo Tomsk Ujung_Pandang Ulaanbaatar Ulan_Bator Urumqi "
      + "Ust-Nera Vientiane Vladivostok Yakutsk Yangon Yekaterinburg Yerevan",
  "Atlantic/": "Azores Bermuda Canary Cape_Verde Faeroe Faroe Jan_Mayen Madeira Reykjavik South_Georgia St_Helena Stanley",
  "Australia/": "ACT Adelaide Brisbane Broken_Hill Canberra Currie Darwin Eucla Hobart LHI Lindeman Lord_Howe Melbourne NSW "
      + "North Perth Queensland South Sydney Tasmania Victoria West Yancowinna",
  "Brazil/": "Acre DeNoronha East West",
  "Canada/": "Atlantic Central Eastern Mountain Newfoundland Pacific Saskatchewan Yukon",
  "Chile/": "Continental EasterIsland",
  "Etc/": "GMT GMT+0 GMT+1 GMT+10 GMT+11 GMT+12 GMT+2 GMT+3 GMT+4 GMT+5 GMT+6 GMT+7 GMT+8 GMT+9 GMT-0 GMT-1 GMT-10 GMT-11 "
      + "GMT-12 GMT-13 GMT-14 GMT-2 GMT-3 GMT-4 GMT-5 GMT-6 GMT-7 GMT-8 GMT-9 GMT0 Greenwich UCT UTC Universal Zulu",
  "Europe/": "Amsterdam Andorra Astrakhan Athens Belfast Belgrade Berlin Bratislava Brussels Bucharest Budapest Busingen "
      + "Chisinau Copenhagen Dublin Gibraltar Guernsey Helsinki Isle_of_Man Istanbul Jersey Kaliningrad Kiev Kirov Kyiv "
      + "Lisbon Ljubljana London Luxembourg Madrid Malta Mariehamn Minsk Monaco Moscow Nicosia Oslo Paris Podgorica "
      + "Prague Riga Rome Samara San_Marino Sarajevo Saratov Simferopol Skopje Sofia Stockholm Tallinn Tirane Tiraspol "
      + "Ulyanovsk Uzhgorod Vaduz Vatican Vienna Vilnius Volgograd Warsaw Zagreb Zaporozhye Zurich",
  "Indian/": "Antananarivo Chagos Christmas Cocos Comoro Kerguelen Mahe Maldives Mauritius Mayotte Reunion",
  "Mexico/": "BajaNorte BajaSur General",
  "Pacific/": "Apia Auckland Bougainville Chatham Chuuk Easter Efate Enderbury Fakaofo Fiji Funafuti Galapagos Gambier "
      + "Guadalcanal Guam Honolulu Johnston Kanton Kiritimati Kosrae Kwajalein Majuro Marquesas Midway Nauru Niue "
      + "Norfolk Noumea Pago_Pago Palau Pitcairn Pohnpei Ponape Port_Moresby Rarotonga Saipan Samoa Tahiti Tarawa "
      + "Tongatapu Truk Wake Wallis Yap",
  "SystemV/": "AST4 AST4ADT CST6 CST6CDT EST5 EST5EDT HST10 MST7 MST7MDT PST8 PST8PDT YST9 YST9YDT",
  "US/": "Alaska Aleutian Arizona Central East-Indiana Eastern Hawaii Indiana-Starke Michigan Mountain Pacific Samoa"
};

/**
 * The ids of TimeZone.JAVA_IDS as keys, built at first use.
 * @private
 */
TimeZone.javaIds = null;

/**
 * The Intl.DateTimeFormat of each id of TimeZone.JAVA_IDS asked for (null when the browser's zone data lacks it), at most one per
 * Java id.
 * @private
 */
TimeZone.formats = Object.create(null);

/**
 * Returns the zone of the given id, as Java's TimeZone.getTimeZone(String) does: an id Java knows (TimeZone.JAVA_IDS, in its
 * own spelling and case), kept as given (an alias such as "Asia/Calcutta" included); else a custom id "GMT" followed by a sign
 * and hours, hours and minutes, or hours, minutes and seconds ("GMT+2", "GMT+0230", "GMT-2:30", "GMT+1:2:03"), a fixed offset
 * whose id is normalised as Java prints it ("GMT+02:00", "GMT-02:30", "GMT+01:02:03", "GMT+00:00" for a zero offset); else "GMT".
 * A null id throws Java's NullPointerException (a TypeError). "UTC", "GMT" and the custom ids are fixed offsets that never ask
 * the browser's zone data (Intl), so Camera.midday does not depend on it.
 * Adapted from java.util.TimeZone.getTimeZone(String) and parseCustomTimeZone (OpenJDK 21)
 * @param {string} id
 * @return {TimeZone}
 */
TimeZone.getTimeZone = function(id) {
  if (id == null) {
    throw new TypeError('Cannot invoke "String.length()" because "id" is null');
  }
  if (id === "UTC" || id === "GMT") {
    return new TimeZone(id, null, 0);
  }
  // No id Java knows parses as a custom id ("GMT" and "GMT0" have no sign), so reading it first changes nothing for them
  var custom = TimeZone.parseCustomTimeZone(id);
  if (custom !== null) {
    return custom;
  }
  var format = TimeZone.getZoneFormat(id);
  if (format !== null) {
    return new TimeZone(id, format, 0);
  }
  return new TimeZone("GMT", null, 0);
}

/**
 * Returns the Intl.DateTimeFormat of the zone <code>id</code>, or null when Java does not know the id (TimeZone.JAVA_IDS) or
 * the browser's zone data lacks it.
 * @param {string} id
 * @return {Intl.DateTimeFormat}
 * @private
 */
TimeZone.getZoneFormat = function(id) {
  if (TimeZone.javaIds === null) {
    var javaIds = Object.create(null);
    for (var area in TimeZone.JAVA_IDS) {
      var names = TimeZone.JAVA_IDS[area].split(" ");
      for (var i = 0; i < names.length; i++) {
        javaIds[area + names[i]] = true;
      }
    }
    TimeZone.javaIds = javaIds;
  }
  if (TimeZone.javaIds[id] !== true) {
    return null;
  }
  var format = TimeZone.formats[id];
  if (format === undefined) {
    try {
      format = new Intl.DateTimeFormat("en-US", {timeZone: id, calendar: "gregory", numberingSystem: "latn",
          hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
          hour: "numeric", minute: "numeric", second: "numeric"});
    } catch (ex) {
      // RangeError: a Java id the browser's zone data lacks (none in Node 24.16's): Java's zone, read here as GMT
      format = null;
    }
    TimeZone.formats[id] = format;
  }
  return format;
}

/**
 * Returns the fixed-offset zone of the custom id <code>id</code>, or null when it is not one.
 * Adapted from java.util.TimeZone.parseCustomTimeZone and sun.util.calendar.ZoneInfoFile.toCustomID (OpenJDK 21)
 * @param {string} id
 * @return {TimeZone}
 * @private
 */
TimeZone.parseCustomTimeZone = function(id) {
  var length = id.length;
  if (length < 5 || id.indexOf("GMT") !== 0) {
    return null;
  }
  var index = 3;
  var negative = false;
  var c = id.charAt(index++);
  if (c === "-") {
    negative = true;
  } else if (c !== "+") {
    return null;
  }
  var hours = 0;
  var minutes = 0;
  var num = 0;
  var countDelim = 0;
  var len = 0;
  while (index < length) {
    c = id.charAt(index++);
    if (c === ":") {
      if (countDelim > 1 || len === 0 || len > 2) {
        return null;
      }
      if (countDelim === 0) {
        hours = num;
      } else {
        minutes = num;
      }
      countDelim++;
      num = 0;
      len = 0;
      continue;
    }
    if (c < "0" || c > "9") {
      return null;
    }
    num = num * 10 + (c.charCodeAt(0) - 48);
    len++;
  }
  if (countDelim === 0) {
    if (len <= 2) {
      hours = num;
    } else if (len <= 4) {
      hours = Math.floor(num / 100);
      minutes = num % 100;
    } else {
      return null;
    }
    num = 0;
  } else if (len !== 2) {
    return null;
  } else if (countDelim === 1) {
    minutes = num;
    num = 0;
  }
  if (hours > 23 || minutes > 59 || num > 59) {
    return null;
  }
  var offset = hours * 3600 + minutes * 60 + num;
  var twoDigits = function(value) {
    return (value < 10 ? "0" : "") + value;
  };
  var customId = "GMT" + (negative ? "-" : "+") + twoDigits(hours) + ":" + twoDigits(minutes)
      + (num !== 0 ? ":" + twoDigits(num) : "");
  // 0 - x, not -x: "GMT-00:00" is offset 0, not -0, as Java's int
  return new TimeZone(customId, null, negative ? 0 - offset * 1000 : offset * 1000);
}

/**
 * Returns the milliseconds since the Epoch of the given fields read in the UTC zone, each out of its range carried into the
 * others (a month 12 is January of the next year, a day 0 the last day of the month before).
 * @param {number} year
 * @param {number} month
 * @param {number} dayOfMonth
 * @param {number} hourOfDay
 * @param {number} minute
 * @param {number} second
 * @param {number} millisecond
 * @return {number}
 * @private
 */
TimeZone.getUTCTime = function(year, month, dayOfMonth, hourOfDay, minute, second, millisecond) {
  var date = new Date(0);
  date.setUTCFullYear(year, month, dayOfMonth);
  date.setUTCHours(hourOfDay, minute, second, millisecond);
  return date.getTime();
}

/**
 * Returns the id of this zone.
 * Adapted from java.util.TimeZone.getID
 * @return {string}
 */
TimeZone.prototype.getID = function() {
  return this.id;
}

/**
 * Returns the offset of this zone from UTC at the given time in milliseconds since the Epoch, daylight saving included.
 * Adapted from java.util.TimeZone.getOffset(long)
 * @param {number} date
 * @return {number}
 */
TimeZone.prototype.getOffset = function(date) {
  if (this.format === null) {
    return this.fixedOffset;
  }
  var parts = this.format.formatToParts(date);
  var fields = {};
  for (var i = 0; i < parts.length; i++) {
    fields[parts[i].type] = parseInt(parts[i].value, 10);
  }
  var seconds = date - (((date % 1000) + 1000) % 1000);
  return TimeZone.getUTCTime(fields.year, fields.month - 1, fields.day, fields.hour, fields.minute, fields.second, 0) - seconds;
}

/**
 * Returns the milliseconds since the Epoch of the given wall time of this zone, as a lenient GregorianCalendar of this zone
 * computes it once the year, the month (0-11), the day of month, the hour of day, the minute, the second and the millisecond
 * are set: a field out of its range is carried into the others; a wall time a daylight saving change skips (in the gap) is
 * read with the offset before the change, so it moves forward by the gap, and a wall time it repeats (in the overlap) is read
 * with the offset after it, the later of the two instants. Java's rule: the offset after a change applies from the wall time
 * of the change plus that offset on.
 * Adapted from java.util.GregorianCalendar.computeTime and sun.util.calendar.ZoneInfo.getOffsetsByWall
 * @param {number} year
 * @param {number} month
 * @param {number} dayOfMonth
 * @param {number} hourOfDay
 * @param {number} minute
 * @param {number} second
 * @param {number} millisecond
 * @return {number}
 */
TimeZone.prototype.computeTime = function(year, month, dayOfMonth, hourOfDay, minute, second, millisecond) {
  var wallTime = TimeZone.getUTCTime(year, month, dayOfMonth, hourOfDay, minute, second, millisecond);
  if (this.format === null) {
    return wallTime - this.fixedOffset;
  }
  // An offset is less than a day: the offsets a day before and a day after the wall time read as UTC frame its change, if any
  var day = 24 * 3600 * 1000;
  var offsetAfter = this.getOffset(wallTime + day);
  if (this.getOffset(wallTime - offsetAfter) === offsetAfter) {
    return wallTime - offsetAfter;
  } else {
    return wallTime - this.getOffset(wallTime - day);
  }
}


/**
 * Creates an EventObject instance. A null source throws Java's IllegalArgumentException("null source"); an undefined one (a missing
 * argument included) too: a JavaScript undefined has no Java counterpart, and the core reads it as Java's null everywhere
 * (<code>== null</code>).
 * Adapted from java.util.EventObject
 * @constructor
 */
function EventObject(source) {
  if (source == null) {
    throw new IllegalArgumentError("null source");
  }
  this.source = source;
}

/**
 * Returns the source of this event.
 * @return {Object}
 */
EventObject.prototype.getSource = function() {
  return this.source;
}


/**
 * Creates a PropertyChangeEvent instance.
 * Adapted from java.beans.PropertyChangeEvent
 * @constructor
 */
function PropertyChangeEvent(source, propertyName, oldValue, newValue) {
  EventObject.call(this, source);
  this.propertyName = propertyName;
  this.newValue = newValue;
  this.oldValue = oldValue;
}
PropertyChangeEvent.prototype = Object.create(EventObject.prototype);
PropertyChangeEvent.prototype.constructor = PropertyChangeEvent;

/**
 * Returns the name of the modified property.
 * @return {string}
 */
PropertyChangeEvent.prototype.getPropertyName = function() {
  return this.propertyName;
}

/**
 * Returns the new value of the property.
 */
PropertyChangeEvent.prototype.getNewValue = function() {
  return this.newValue;
}

/**
 * Returns the old value of the property.
 */
PropertyChangeEvent.prototype.getOldValue = function() {
  return this.oldValue;
}


/**
 * Creates a PropertyChangeListenerProxy instance: a listener added for a property name, as
 * <code>PropertyChangeSupport.getPropertyChangeListeners()</code> lists it.
 * Adapted from java.beans.PropertyChangeListenerProxy
 * @constructor
 */
function PropertyChangeListenerProxy(propertyName, listener) {
  this.propertyName = propertyName;
  this.listener = listener;
}

/**
 * Returns the name of the property this proxy's listener was added for.
 * @return {string}
 */
PropertyChangeListenerProxy.prototype.getPropertyName = function() {
  return this.propertyName;
}

/**
 * Returns the listener of this proxy.
 * Adapted from java.util.EventListenerProxy.getListener()
 */
PropertyChangeListenerProxy.prototype.getListener = function() {
  return this.listener;
}

/**
 * Passes <code>event</code> to the listener of this proxy: its <code>propertyChange</code> method, or the listener itself when it
 * is a function (a listener of the page).
 * @param {PropertyChangeEvent} event
 */
PropertyChangeListenerProxy.prototype.propertyChange = function(event) {
  if (typeof (this.listener) === "function") {
    this.listener(event);
  } else {
    this.listener.propertyChange(event);
  }
}


/**
 * The keys of a <code>java.util.HashMap&lt;String, ?&gt;</code> (OpenJDK 21), as far as they tell the order of its iterator: the table of bins and the trees of
 * <code>HashMap</code> and <code>HashMap.TreeNode</code> without the values. A null key is a key (hash 0); the table is made by the first put (16 buckets, or the size
 * the copy constructor gives it); a put of a new key goes at the end of its bin, or, in a tree bin, right after its parent in the chain
 * (<code>putTreeVal</code>); a bin that already holds 8 keys doubles a table of fewer than 64 buckets and is turned into a red-black tree (the root first in the bin)
 * in a bigger one (<code>treeifyBin</code>, <code>treeify</code>, <code>moveRootToFront</code>); the table doubles when the keys outnumber three quarters of it
 * (<code>resize</code>, which splits a tree bin and turns the halves of 6 keys or fewer back into lists); a remove (<code>removeTreeNode</code>) never shrinks the
 * table and turns a tree too small back into a list. The tree orders its keys by hash, then by <code>String.compareTo</code>, then (a null key against another) as
 * <code>tieBreakOrder</code> does. The iterator walks the bins and the chain of each (<code>next</code>).
 * <code>modCount</code> counts the structural changes (a new key, a remove), as HashMap does, so that the key set of <code>keySet()</code> is fail-fast.
 * @param {Array} [copiedKeys] the keys, in iteration order, of the map this one is a copy of (<code>new HashMap(map)</code>), which sizes the table
 * @constructor
 */
function JavaHashMapKeys(copiedKeys) {
  this.table = [];
  this.count = 0;
  this.initialCapacity = 16;
  this.modCount = 0;
  if (copiedKeys !== undefined && copiedKeys.length > 0) {
    // HashMap.putMapEntries (OpenJDK 19 and later): the table of a copy is the power of two from ceil(size / 0.75) (tableSizeFor), then the keys are put one by one
    var wanted = Math.ceil(copiedKeys.length / 0.75);
    var capacity = 1;
    while (capacity < wanted) {
      capacity *= 2;
    }
    this.initialCapacity = capacity;
    for (var i = 0; i < copiedKeys.length; i++) {
      this.put(copiedKeys[i]);
    }
    this.modCount = 0;
  }
}

/**
 * Returns HashMap.hash of <code>key</code>: the String hash code spread (0 for null), as a signed int.
 * @private
 */
JavaHashMapKeys.hash = function(key) {
  var hash = key === null ? 0 : Strings.hashCode(key);
  return (hash ^ (hash >>> 16)) | 0;
}

/**
 * Returns a node of a bin: a list node, or a tree node (<code>tree</code>) with its links.
 * @private
 */
JavaHashMapKeys.node = function(key, hash, next, tree) {
  return { key: key, hash: hash, next: next, tree: tree, prev: null, left: null, right: null, parent: null, red: false };
}

/**
 * Returns <code>compareComparables</code> of a key against another, or 0 when the tree must break the tie: <code>String.compareTo</code> of two strings,
 * and 0 when one is null (<code>comparableClassFor</code> is null for a null key, and <code>compareComparables</code> is 0 for a null other).
 * @private
 */
JavaHashMapKeys.compare = function(key, other) {
  if (key === null || other === null || key === other) {
    return 0;
  }
  return key < other ? -1 : 1;
}

/**
 * Returns the side of <code>other</code> at which a tree puts <code>key</code> (negative: left, else right): by hash, by compareTo, then
 * <code>tieBreakOrder</code>, which for two distinct keys is reached only with a null one (<code>Objects.identityHashCode(null)</code> is 0) and puts null first.
 * @private
 */
JavaHashMapKeys.direction = function(key, hash, other) {
  if (other.hash !== hash) {
    return other.hash > hash ? -1 : 1;
  }
  return JavaHashMapKeys.compare(key, other.key) || (key === null ? -1 : 1);
}

/** HashMap.TreeNode.rotateLeft @private */
JavaHashMapKeys.rotateLeft = function(root, p) {
  var r;
  if (p !== null && (r = p.right) !== null) {
    var rl = p.right = r.left;
    if (rl !== null) {
      rl.parent = p;
    }
    var pp = r.parent = p.parent;
    if (pp === null) {
      (root = r).red = false;
    } else if (pp.left === p) {
      pp.left = r;
    } else {
      pp.right = r;
    }
    r.left = p;
    p.parent = r;
  }
  return root;
}

/** HashMap.TreeNode.rotateRight @private */
JavaHashMapKeys.rotateRight = function(root, p) {
  var l;
  if (p !== null && (l = p.left) !== null) {
    var lr = p.left = l.right;
    if (lr !== null) {
      lr.parent = p;
    }
    var pp = l.parent = p.parent;
    if (pp === null) {
      (root = l).red = false;
    } else if (pp.right === p) {
      pp.right = l;
    } else {
      pp.left = l;
    }
    l.right = p;
    p.parent = l;
  }
  return root;
}

/** HashMap.TreeNode.balanceInsertion @private */
JavaHashMapKeys.balanceInsertion = function(root, x) {
  x.red = true;
  for (var xp, xpp, xppl, xppr;;) {
    xp = x.parent;
    if (xp === null) {
      x.red = false;
      return x;
    }
    xpp = xp.parent;
    if (!xp.red || xpp === null) {
      return root;
    }
    xppl = xpp.left;
    if (xp === xppl) {
      xppr = xpp.right;
      if (xppr !== null && xppr.red) {
        xppr.red = false;
        xp.red = false;
        xpp.red = true;
        x = xpp;
      } else {
        if (x === xp.right) {
          root = JavaHashMapKeys.rotateLeft(root, x = xp);
          xp = x.parent;
          xpp = xp === null ? null : xp.parent;
        }
        if (xp !== null) {
          xp.red = false;
          if (xpp !== null) {
            xpp.red = true;
            root = JavaHashMapKeys.rotateRight(root, xpp);
          }
        }
      }
    } else {
      if (xppl !== null && xppl.red) {
        xppl.red = false;
        xp.red = false;
        xpp.red = true;
        x = xpp;
      } else {
        if (x === xp.left) {
          root = JavaHashMapKeys.rotateRight(root, x = xp);
          xp = x.parent;
          xpp = xp === null ? null : xp.parent;
        }
        if (xp !== null) {
          xp.red = false;
          if (xpp !== null) {
            xpp.red = true;
            root = JavaHashMapKeys.rotateLeft(root, xpp);
          }
        }
      }
    }
  }
}

/** HashMap.TreeNode.balanceDeletion @private */
JavaHashMapKeys.balanceDeletion = function(root, x) {
  for (var xp, xpl, xpr;;) {
    if (x === null || x === root) {
      return root;
    }
    xp = x.parent;
    if (xp === null) {
      x.red = false;
      return x;
    }
    if (x.red) {
      x.red = false;
      return root;
    }
    xpl = xp.left;
    if (xpl === x) {
      xpr = xp.right;
      if (xpr !== null && xpr.red) {
        xpr.red = false;
        xp.red = true;
        root = JavaHashMapKeys.rotateLeft(root, xp);
        xp = x.parent;
        xpr = xp === null ? null : xp.right;
      }
      if (xpr === null) {
        x = xp;
      } else {
        var sl = xpr.left;
        var sr = xpr.right;
        if ((sr === null || !sr.red) && (sl === null || !sl.red)) {
          xpr.red = true;
          x = xp;
        } else {
          if (sr === null || !sr.red) {
            if (sl !== null) {
              sl.red = false;
            }
            xpr.red = true;
            root = JavaHashMapKeys.rotateRight(root, xpr);
            xp = x.parent;
            xpr = xp === null ? null : xp.right;
          }
          if (xpr !== null) {
            xpr.red = xp === null ? false : xp.red;
            sr = xpr.right;
            if (sr !== null) {
              sr.red = false;
            }
          }
          if (xp !== null) {
            xp.red = false;
            root = JavaHashMapKeys.rotateLeft(root, xp);
          }
          x = root;
        }
      }
    } else {
      if (xpl !== null && xpl.red) {
        xpl.red = false;
        xp.red = true;
        root = JavaHashMapKeys.rotateRight(root, xp);
        xp = x.parent;
        xpl = xp === null ? null : xp.left;
      }
      if (xpl === null) {
        x = xp;
      } else {
        var sl2 = xpl.left;
        var sr2 = xpl.right;
        if ((sl2 === null || !sl2.red) && (sr2 === null || !sr2.red)) {
          xpl.red = true;
          x = xp;
        } else {
          if (sl2 === null || !sl2.red) {
            if (sr2 !== null) {
              sr2.red = false;
            }
            xpl.red = true;
            root = JavaHashMapKeys.rotateLeft(root, xpl);
            xp = x.parent;
            xpl = xp === null ? null : xp.left;
          }
          if (xpl !== null) {
            xpl.red = xp === null ? false : xp.red;
            sl2 = xpl.left;
            if (sl2 !== null) {
              sl2.red = false;
            }
          }
          if (xp !== null) {
            xp.red = false;
            root = JavaHashMapKeys.rotateRight(root, xp);
          }
          x = root;
        }
      }
    }
  }
}

/**
 * HashMap.TreeNode.moveRootToFront: the root of the tree becomes the first node of its bin, in the chain.
 * @private
 */
JavaHashMapKeys.prototype.moveRootToFront = function(root) {
  var index = (this.table.length - 1) & root.hash;
  var first = this.table[index];
  if (root !== first) {
    this.table[index] = root;
    var rp = root.prev;
    var rn = root.next;
    if (rn !== null) {
      rn.prev = rp;
    }
    if (rp !== null) {
      rp.next = rn;
    }
    first.prev = root;
    root.next = first;
    root.prev = null;
  }
}

/**
 * HashMap.TreeNode.treeify: builds the tree of the chain that starts at <code>first</code> (inserting its nodes in the chain's order) and moves its root first.
 * @private
 */
JavaHashMapKeys.prototype.treeify = function(first) {
  var root = null;
  for (var x = first, next; x !== null; x = next) {
    next = x.next;
    x.left = x.right = null;
    if (root === null) {
      x.parent = null;
      x.red = false;
      root = x;
    } else {
      for (var p = root;;) {
        var dir = JavaHashMapKeys.direction(x.key, x.hash, p);
        var xp = p;
        p = dir <= 0 ? p.left : p.right;
        if (p === null) {
          x.parent = xp;
          if (dir <= 0) {
            xp.left = x;
          } else {
            xp.right = x;
          }
          root = JavaHashMapKeys.balanceInsertion(root, x);
          break;
        }
      }
    }
  }
  this.moveRootToFront(root);
}

/**
 * HashMap.TreeNode.untreeify: the chain of list nodes in the order of the chain of tree nodes that starts at <code>first</code>.
 * @private
 */
JavaHashMapKeys.untreeify = function(first) {
  var head = null;
  var tail = null;
  for (var q = first; q !== null; q = q.next) {
    var p = JavaHashMapKeys.node(q.key, q.hash, null, false);
    if (tail === null) {
      head = p;
    } else {
      tail.next = p;
    }
    tail = p;
  }
  return head;
}

/**
 * HashMap.resize: the table doubles (or is made, the first time), each bin split in two in order, a tree bin through <code>TreeNode.split</code>.
 * @private
 */
JavaHashMapKeys.prototype.resize = function() {
  var oldTable = this.table;
  var oldCapacity = oldTable.length;
  var capacity = oldCapacity === 0 ? this.initialCapacity : oldCapacity * 2;
  var table = [];
  for (var i = 0; i < capacity; i++) {
    table.push(null);
  }
  this.table = table;
  for (var j = 0; j < oldCapacity; j++) {
    var first = oldTable[j];
    if (first === null) {
      continue;
    }
    var loHead = null, loTail = null, hiHead = null, hiTail = null, loCount = 0, hiCount = 0;
    for (var e = first, next; e !== null; e = next) {
      next = e.next;
      if (first.tree) {
        e.next = null;
      }
      if ((e.hash & oldCapacity) === 0) {
        if (first.tree) {
          e.prev = loTail;
        }
        if (loTail === null) {
          loHead = e;
        } else {
          loTail.next = e;
        }
        loTail = e;
        loCount++;
      } else {
        if (first.tree) {
          e.prev = hiTail;
        }
        if (hiTail === null) {
          hiHead = e;
        } else {
          hiTail.next = e;
        }
        hiTail = e;
        hiCount++;
      }
    }
    if (loTail !== null && !first.tree) {
      loTail.next = null;
    }
    if (hiTail !== null && !first.tree) {
      hiTail.next = null;
    }
    if (!first.tree) {
      table[j] = loHead;
      table[j + oldCapacity] = hiHead;
    } else {
      // TreeNode.split: a half of 6 nodes or fewer is a list again, a bigger one stays the tree it was when the other half is empty, else it is built again
      if (loHead !== null) {
        if (loCount <= 6) {
          table[j] = JavaHashMapKeys.untreeify(loHead);
        } else {
          table[j] = loHead;
          if (hiHead !== null) {
            this.treeify(loHead);
          }
        }
      }
      if (hiHead !== null) {
        if (hiCount <= 6) {
          table[j + oldCapacity] = JavaHashMapKeys.untreeify(hiHead);
        } else {
          table[j + oldCapacity] = hiHead;
          if (loHead !== null) {
            this.treeify(hiHead);
          }
        }
      }
    }
  }
}

/**
 * Returns the node of <code>key</code>, or null.
 * @private
 */
JavaHashMapKeys.prototype.find = function(key) {
  if (this.table.length === 0) {
    return null;
  }
  for (var e = this.table[(this.table.length - 1) & JavaHashMapKeys.hash(key)]; e !== null; e = e.next) {
    if (e.key === key) {
      return e;
    }
  }
  return null;
}

/**
 * Returns <code>true</code> if the map holds <code>key</code>.
 */
JavaHashMapKeys.prototype.has = function(key) {
  return this.find(key) !== null;
}

/**
 * Returns the number of keys.
 */
JavaHashMapKeys.prototype.size = function() {
  return this.count;
}

/**
 * Puts <code>key</code> (HashMap.putVal): nothing for a key that is already there, else a new node goes at the end of its bin, or after its parent in a tree
 * (<code>putTreeVal</code>); a bin that held 8 nodes is treeified (<code>treeifyBin</code>: the table doubles instead when it has fewer than 64 buckets), and the table
 * doubles when the keys outnumber three quarters of it.
 * @return {boolean} <code>true</code> if the key is new
 */
JavaHashMapKeys.prototype.put = function(key) {
  if (this.has(key)) {
    return false;
  }
  if (this.table.length === 0) {
    this.resize();
  }
  var hash = JavaHashMapKeys.hash(key);
  var index = (this.table.length - 1) & hash;
  var first = this.table[index];
  if (first === null) {
    this.table[index] = JavaHashMapKeys.node(key, hash, null, false);
  } else if (first.tree) {
    var root = first;
    while (root.parent !== null) {
      root = root.parent;
    }
    for (var p = root;;) {
      var dir = JavaHashMapKeys.direction(key, hash, p);
      var xp = p;
      p = dir <= 0 ? p.left : p.right;
      if (p === null) {
        var xpn = xp.next;
        var x = JavaHashMapKeys.node(key, hash, xpn, true);
        if (dir <= 0) {
          xp.left = x;
        } else {
          xp.right = x;
        }
        xp.next = x;
        x.parent = x.prev = xp;
        if (xpn !== null) {
          xpn.prev = x;
        }
        this.moveRootToFront(JavaHashMapKeys.balanceInsertion(root, x));
        break;
      }
    }
  } else {
    var binCount = 0;
    var last = first;
    while (last.next !== null) {
      last = last.next;
      binCount++;
    }
    last.next = JavaHashMapKeys.node(key, hash, null, false);
    if (binCount >= 7) {
      this.treeifyBin(index);
    }
  }
  this.modCount++;
  this.count++;
  if (this.count > Math.floor(this.table.length * 0.75)) {
    this.resize();
  }
  return true;
}

/**
 * Puts the <code>keys</code> of another map in order (HashMap.putAll, putMapEntries of a map that has its table): the table first doubles, one resize at a time, while the other
 * map has more entries than the threshold (three quarters of the table), then the keys are put one by one.
 * @param {Array} keys the keys of the other map, in its iteration order
 */
JavaHashMapKeys.prototype.putAll = function(keys) {
  while (keys.length > Math.floor(this.table.length * 0.75)) {
    this.resize();
  }
  for (var i = 0; i < keys.length; i++) {
    this.put(keys[i]);
  }
}

/**
 * HashMap.treeifyBin: a table of fewer than 64 buckets doubles, else the bin becomes a tree.
 * @private
 */
JavaHashMapKeys.prototype.treeifyBin = function(index) {
  if (this.table.length < 64) {
    this.resize();
  } else {
    var head = null;
    var tail = null;
    for (var e = this.table[index]; e !== null; e = e.next) {
      var p = JavaHashMapKeys.node(e.key, e.hash, null, true);
      if (tail === null) {
        head = p;
      } else {
        p.prev = tail;
        tail.next = p;
      }
      tail = p;
    }
    this.table[index] = head;
    this.treeify(head);
  }
}

/**
 * Removes <code>key</code> (HashMap.removeNode); the table keeps its size, and a tree bin goes through <code>removeTreeNode</code>.
 * @return {boolean} <code>true</code> if the key was there
 */
JavaHashMapKeys.prototype.remove = function(key) {
  var node = this.find(key);
  if (node === null) {
    return false;
  }
  var index = (this.table.length - 1) & node.hash;
  if (node.tree) {
    this.removeTreeNode(node, index);
  } else if (this.table[index] === node) {
    this.table[index] = node.next;
  } else {
    var p = this.table[index];
    while (p.next !== node) {
      p = p.next;
    }
    p.next = node.next;
  }
  this.modCount++;
  this.count--;
  return true;
}

/**
 * HashMap.TreeNode.removeTreeNode (movable): the node leaves the chain and the tree; a tree that is too small becomes a list.
 * @private
 */
JavaHashMapKeys.prototype.removeTreeNode = function(node, index) {
  var table = this.table;
  var first = table[index];
  var root = first;
  var succ = node.next;
  var pred = node.prev;
  if (pred === null) {
    table[index] = first = succ;
  } else {
    pred.next = succ;
  }
  if (succ !== null) {
    succ.prev = pred;
  }
  if (first === null) {
    return;
  }
  while (root.parent !== null) {
    root = root.parent;
  }
  var rl;
  if (root.right === null || (rl = root.left) === null || rl.left === null) {
    table[index] = JavaHashMapKeys.untreeify(first);
    return;
  }
  var p = node, pl = node.left, pr = node.right, replacement;
  if (pl !== null && pr !== null) {
    var s = pr, sl;
    while ((sl = s.left) !== null) {
      s = sl;
    }
    var c = s.red;
    s.red = p.red;
    p.red = c;
    var sr = s.right;
    var pp = p.parent;
    if (s === pr) {
      p.parent = s;
      s.right = p;
    } else {
      var sp = s.parent;
      if ((p.parent = sp) !== null) {
        if (s === sp.left) {
          sp.left = p;
        } else {
          sp.right = p;
        }
      }
      if ((s.right = pr) !== null) {
        pr.parent = s;
      }
    }
    p.left = null;
    if ((p.right = sr) !== null) {
      sr.parent = p;
    }
    if ((s.left = pl) !== null) {
      pl.parent = s;
    }
    if ((s.parent = pp) === null) {
      root = s;
    } else if (p === pp.left) {
      pp.left = s;
    } else {
      pp.right = s;
    }
    replacement = sr !== null ? sr : p;
  } else if (pl !== null) {
    replacement = pl;
  } else if (pr !== null) {
    replacement = pr;
  } else {
    replacement = p;
  }
  if (replacement !== p) {
    var parent = replacement.parent = p.parent;
    if (parent === null) {
      (root = replacement).red = false;
    } else if (p === parent.left) {
      parent.left = replacement;
    } else {
      parent.right = replacement;
    }
    p.left = p.right = p.parent = null;
  }
  var r = p.red ? root : JavaHashMapKeys.balanceDeletion(root, replacement);
  if (replacement === p) {
    var detached = p.parent;
    p.parent = null;
    if (detached !== null) {
      if (p === detached.left) {
        detached.left = null;
      } else if (p === detached.right) {
        detached.right = null;
      }
    }
  }
  this.moveRootToFront(r);
}

/**
 * Returns the keys in the order the iterator of the map lists them: the bins in order, the chain (<code>next</code>) of each.
 * @return {Array}
 */
JavaHashMapKeys.prototype.order = function() {
  var keys = [];
  for (var i = 0; i < this.table.length; i++) {
    for (var e = this.table[i]; e !== null; e = e.next) {
      keys.push(e.key);
    }
  }
  return keys;
}

/**
 * Returns the keys put one by one in a new HashMap, in the order its iterator lists them.
 * @param {Array} keys
 * @return {Array}
 */
JavaHashMapKeys.orderOf = function(keys) {
  var map = new JavaHashMapKeys();
  for (var i = 0; i < keys.length; i++) {
    map.put(keys[i]);
  }
  return map.order();
}

/**
 * Returns <code>map.keySet()</code>: a live {@link JavaKeySet} of this map, in the order of its iterator.
 * @return {JavaKeySet}
 */
JavaHashMapKeys.prototype.keySet = function() {
  return new JavaKeySet(this);
}

/**
 * A <code>java.util.Set&lt;String&gt;</code> that is the key set of a map, as <code>HashMap.keySet()</code> is: <code>size()</code>, <code>isEmpty()</code>,
 * <code>contains(key)</code> and <code>toArray()</code> read the map as it is, and <code>iterator()</code> is fail-fast (<code>HashMap.HashIterator</code>: it lists the keys the map
 * had when it was made, <code>hasNext()</code> does not look again, and <code>next()</code> throws a ConcurrentModificationException when the map changed its structure since,
 * a NoSuchElementException when the keys are all given).
 * @param {{modCount: number, size: function(): number, has: function(*): boolean, order: function(): Array}} map the keys: a {@link JavaHashMapKeys}, or the object of {@link JavaKeySet.of}
 * @constructor
 */
function JavaKeySet(map) {
  this.map = map;
}

/**
 * Returns the key set of a map that never changes (a singleton or an empty map, <code>Collections.unmodifiableSet</code> of fixed keys), listing <code>keys</code> in that order.
 * @param {Array} keys
 * @return {JavaKeySet}
 */
JavaKeySet.of = function(keys) {
  var fixed = keys.slice(0);
  return new JavaKeySet({
      modCount: 0,
      size: function() {
        return fixed.length;
      },
      has: function(key) {
        return fixed.indexOf(key) >= 0;
      },
      order: function() {
        return fixed.slice(0);
      }
    });
}

/**
 * Returns the number of keys the map has now.
 * @return {number}
 */
JavaKeySet.prototype.size = function() {
  return this.map.size();
}

/**
 * Returns <code>true</code> if the map has no key now.
 * @return {boolean}
 */
JavaKeySet.prototype.isEmpty = function() {
  return this.map.size() === 0;
}

/**
 * Returns <code>true</code> if the map has <code>key</code> now.
 * @param {string|null} key
 * @return {boolean}
 */
JavaKeySet.prototype.contains = function(key) {
  return this.map.has(key);
}

/**
 * Returns a new array of the keys the map has now, in the order of its iterator.
 * @return {Array}
 */
JavaKeySet.prototype.toArray = function() {
  return this.map.order();
}

/**
 * Returns an iterator over the keys the map has now: fail-fast, as HashMap.HashIterator.
 * @return {{hasNext: function(): boolean, next: function(): (string|null)}}
 */
JavaKeySet.prototype.iterator = function() {
  var map = this.map;
  var expectedModCount = map.modCount;
  var keys = map.order();
  var index = 0;
  return {
      hasNext: function() {
        return index < keys.length;
      },
      next: function() {
        if (map.modCount !== expectedModCount) {
          throw new ConcurrentModificationError();
        }
        if (index >= keys.length) {
          throw new NoSuchElementError();
        }
        return keys[index++];
      }
    };
}

/**
 * Creates a PropertyChangeSupport instance.
 * Adapted from java.beans.PropertyChangeSupport
 * @constructor
 */
function PropertyChangeSupport(source) {
  this.source = source;
  // Java's ChangeListenerMap.map: null while no listener is added, else its HashMap from a property name (null for the listeners
  // of every property) to the listeners added for it, in the order added. Kept as the entries in the order they came and the keys
  // of a JavaHashMapKeys, from which getPropertyChangeListeners() lists the names in the order of Java's HashMap.
  this.map = null;
}

/**
 * Adds the <code>listener</code> in parameter to the list of listeners that may be notified. As in Java, a null listener, or a
 * null property name, adds nothing, and a {@link PropertyChangeListenerProxy} (an element of
 * <code>getPropertyChangeListeners()</code>) adds its listener for its property name.
 * @param {string} [propertyName] the name of an optional property to listen
 * @param listener  a callback that will be called with a {@link PropertyChangeEvent} instance
 */
PropertyChangeSupport.prototype.addPropertyChangeListener = function(propertyName, listener) {
  if (listener === undefined) {
    // One parameter
    listener = propertyName;
    if (listener instanceof PropertyChangeListenerProxy) {
      this.addPropertyChangeListener(listener.getPropertyName(), listener.getListener());
    } else if (listener != null) {
      this.addListener(null, listener);
    }
  } else if (propertyName != null && listener != null) {
    listener = PropertyChangeSupport.extract(listener);
    if (listener != null) {
      this.addListener(propertyName, listener);
    }
  }
}

/**
 * Removes the <code>listener</code> in parameter to the list of listeners that may be notified. As in Java, one registration of
 * the listener for that property name goes (a listener added twice is still notified once), a null listener or property name
 * removes nothing, and a {@link PropertyChangeListenerProxy} removes its listener for its property name.
 * @param listener the listener to remove. If it doesn't exist, it's simply ignored.
 */
PropertyChangeSupport.prototype.removePropertyChangeListener = function(propertyName, listener) {
  if (listener === undefined) {
    // One parameter
    listener = propertyName;
    if (listener instanceof PropertyChangeListenerProxy) {
      this.removePropertyChangeListener(listener.getPropertyName(), listener.getListener());
    } else if (listener != null) {
      this.removeListener(null, listener);
    }
  } else if (propertyName != null && listener != null) {
    listener = PropertyChangeSupport.extract(listener);
    if (listener != null) {
      this.removeListener(propertyName, listener);
    }
  }
}

/**
 * Returns the listeners added: without a property name, those added for every property, then, for each property name, a
 * {@link PropertyChangeListenerProxy} of each listener added for it, the names in the order of Java's HashMap and each name's
 * listeners in the order added; with a property name, the listeners added for it, in the order added (none for a null name).
 * A new array at each call.
 * Adapted from java.beans.PropertyChangeSupport.getPropertyChangeListeners() and getPropertyChangeListeners(String)
 * @param {string} [propertyName] the name of an optional listened property
 * @return {Array}
 */
PropertyChangeSupport.prototype.getPropertyChangeListeners = function(propertyName) {
  if (arguments.length === 0) {
    var listeners = this.getListeners(null);
    var entries = this.getEntriesInHashMapOrder();
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].name !== null) {
        for (var j = 0; j < entries[i].listeners.length; j++) {
          listeners.push(new PropertyChangeListenerProxy(entries[i].name, entries[i].listeners [j]));
        }
      }
    }
    return listeners;
  } else {
    return propertyName != null ? this.getListeners(propertyName) : [];
  }
}

/**
 * Fires a property change event.
 * @param propertyName {string} the name of the modified property
 * @param oldValue old value
 * @param newValue new value
 */
PropertyChangeSupport.prototype.firePropertyChange = function(propertyName, oldValue, newValue) {
  // As in Java, fires unless both values are non-null and oldValue.equals(newValue)
  if (oldValue == null || newValue == null || !Objects.equals(oldValue, newValue)) {
    var ev = new PropertyChangeEvent(this.source, propertyName, oldValue, newValue);
    // As in Java, the listeners added with no property name, then those added for this name,
    // both lists read before any listener is told
    var listeners = this.getListeners(null).concat(propertyName != null ? this.getListeners(propertyName) : []);
    for (var j = 0; j < listeners.length; j++) {
      if (typeof (listeners[j]) === "function") {
        listeners[j](ev);
      } else {
        listeners[j].propertyChange(ev);
      }
    }
  }
}

/**
 * Returns a copy of the listeners added for <code>name</code> (null: for every property), in the order added.
 * @private
 */
PropertyChangeSupport.prototype.getListeners = function(name) {
  var entry = this.getEntry(name);
  return entry !== null ? entry.listeners.slice(0) : [];
}

/**
 * Returns the entry of <code>name</code> in the map, or null.
 * @private
 */
PropertyChangeSupport.prototype.getEntry = function(name) {
  if (this.map !== null) {
    for (var i = 0; i < this.map.entries.length; i++) {
      if (this.map.entries[i].name === name) {
        return this.map.entries[i];
      }
    }
  }
  return null;
}

/**
 * Adds <code>listener</code> after the listeners of <code>name</code>, as Java's ChangeListenerMap.add puts the name in its
 * HashMap: <code>JavaHashMapKeys.put</code> places the name (the end of its bucket, the doubling of the table, the trees of a
 * long bucket).
 * @private
 */
PropertyChangeSupport.prototype.addListener = function(name, listener) {
  if (this.map === null) {
    this.map = { keys: new JavaHashMapKeys(), entries: [] };
  }
  var entry = this.getEntry(name);
  if (entry !== null) {
    entry.listeners.push(listener);
  } else {
    this.map.keys.put(name);
    this.map.entries.push({ name: name, listeners: [listener] });
  }
}

/**
 * Removes the first registration of <code>listener</code> for <code>name</code>, then the name once it has no listener, then the
 * map once it has no name, as Java's ChangeListenerMap.remove does.
 * @private
 */
PropertyChangeSupport.prototype.removeListener = function(name, listener) {
  var entry = this.getEntry(name);
  if (entry !== null) {
    var index = entry.listeners.indexOf(listener);
    if (index >= 0) {
      entry.listeners.splice(index, 1);
      if (entry.listeners.length === 0) {
        this.map.keys.remove(name);
        this.map.entries.splice(this.map.entries.indexOf(entry), 1);
        if (this.map.entries.length === 0) {
          this.map = null;
        }
      }
    }
  }
}

/**
 * Returns the entries of the map in the order Java's HashMap iterates its keys, which is <code>JavaHashMapKeys.order()</code>:
 * by bucket, and in a bucket in the order the keys came, the trees Java makes of a long bucket included.
 * @private
 */
PropertyChangeSupport.prototype.getEntriesInHashMapOrder = function() {
  if (this.map === null) {
    return [];
  }
  var map = this.map;
  return map.keys.order().map(function(name) {
      return map.entries[map.entries.map(function(entry) {
          return entry.name;
        }).indexOf(name)];
    });
}

/**
 * Returns the listener of <code>listener</code>, unwrapped from its proxies, as Java's ChangeListenerMap.extract.
 * @private
 */
PropertyChangeSupport.extract = function(listener) {
  while (listener instanceof PropertyChangeListenerProxy) {
    listener = listener.getListener();
  }
  return listener;
}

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

