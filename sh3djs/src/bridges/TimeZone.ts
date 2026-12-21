/*
 * Converted from Sweet Home 3D JS 7.5.2's core.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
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
/**
 * A time zone: the zone of the browser's zone data (<code>format</code>, an Intl.DateTimeFormat of the zone) or a fixed offset (<code>format</code> null). Made by
 * <code>TimeZone.getTimeZone</code>. The zone never depends on the browser's own zone. Java's zone data and the browser's (ICU) may differ (docs/FORK.md, "The zone bridge").
 * Adapted from java.util.TimeZone, sun.util.calendar.ZoneInfo and java.util.GregorianCalendar.computeTime
 */
class TimeZone {
    /** The year whose 1 January and 1 July give the raw offset of a zone's last rule. */
    private static readonly RULE_YEAR: number = 2100;

    private readonly id: string;
    /** The Intl.DateTimeFormat of the zone, or null for a fixed offset. */
    private readonly format: Intl.DateTimeFormat | null;
    /** The offset in milliseconds of a fixed-offset zone. */
    private readonly fixedOffset: number;

    private constructor(id: string, format: Intl.DateTimeFormat | null, fixedOffset: number) {
        this.id = id;
        this.format = format;
        this.fixedOffset = fixedOffset;
    }

    /**
     * The ids OpenJDK 21 knows (21.0.13, tzdb 2026e: TimeZone.getAvailableIDs(), which holds every id of sun.util.calendar.ZoneInfoFile,
     * its aliases and old three-letter mappings included), grouped by their area, in Java's spelling. Java knows an id only in this
     * spelling and case; the browser's zone data reads ids in any case and knows some Java does not (US/Pacific-New), so the bridge
     * asks the browser only for these.
     */
    private static readonly JAVA_IDS: { [area: string]: string } = {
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
     * The ids of TimeZone.JAVA_IDS as keys, built at the first use, and the Intl.DateTimeFormat of each id of it asked for (null when the browser's zone data lacks
     * it), at most one per Java id.
     */
    private static readonly cache: { javaIds: { [id: string]: boolean } | null; formats: { [id: string]: Intl.DateTimeFormat | null } } = {
        javaIds: null,
        formats: Object.create(null)
    };

    /**
     * Returns the zone of the given id, as Java's TimeZone.getTimeZone(String) does: an id Java knows (TimeZone.JAVA_IDS, in its
     * own spelling and case), kept as given (an alias such as "Asia/Calcutta" included); else a custom id "GMT" followed by a sign
     * and hours, hours and minutes, or hours, minutes and seconds ("GMT+2", "GMT+0230", "GMT-2:30", "GMT+1:2:03"), a fixed offset
     * whose id is normalised as Java prints it ("GMT+02:00", "GMT-02:30", "GMT+01:02:03", "GMT+00:00" for a zero offset); else "GMT".
     * A null id throws Java's NullPointerException (a TypeError). "UTC", "GMT" and the custom ids are fixed offsets that never ask
     * the browser's zone data (Intl), so Camera.midday does not depend on it.
     * Adapted from java.util.TimeZone.getTimeZone(String) and parseCustomTimeZone (OpenJDK 21)
     */
    public static getTimeZone(id: string): TimeZone {
        if (id == null) {
            throw new TypeError("Cannot invoke \"String.length()\" because \"id\" is null");
        }
        if (id === "UTC" || id === "GMT") {
            return new TimeZone(id, null, 0);
        }
        // No id Java knows parses as a custom id ("GMT" and "GMT0" have no sign), so reading it first changes nothing for them
        const custom = TimeZone.parseCustomTimeZone(id);
        if (custom != null) {
            return custom;
        }
        const format = TimeZone.getZoneFormat(id);
        if (format != null) {
            return new TimeZone(id, format, 0);
        }
        return new TimeZone("GMT", null, 0);
    }

    /**
     * Returns the ids Java knows (TimeZone.JAVA_IDS), a new array each call, sorted as Java's Arrays.sort sorts strings. Java's TimeZone.getAvailableIDs() gives the
     * same ids in the order of its zone data; its callers sort them (CompassPanel.java:265), so the bridge gives them sorted.
     * Adapted from java.util.TimeZone.getAvailableIDs() (OpenJDK 21)
     */
    public static getAvailableIDs(): string[] {
        const ids: string[] = [];
        for (const area in TimeZone.JAVA_IDS) {
            for (const name of TimeZone.JAVA_IDS[area].split(" ")) {
                ids.push(area + name);
            }
        }
        // the default sort compares UTF-16 code units, as Java's String.compareTo
        return ids.sort();
    }

    /** Returns the Intl.DateTimeFormat of the zone <code>id</code>, or null when Java does not know the id (TimeZone.JAVA_IDS) or the browser's zone data lacks it. */
    private static getZoneFormat(id: string): Intl.DateTimeFormat | null {
        let javaIds = TimeZone.cache.javaIds;
        if (javaIds == null) {
            javaIds = Object.create(null) as { [id: string]: boolean };
            for (const area in TimeZone.JAVA_IDS) {
                const names = TimeZone.JAVA_IDS[area].split(" ");
                for (let i = 0; i < names.length; i++) {
                    javaIds[area + names[i]] = true;
                }
            }
            TimeZone.cache.javaIds = javaIds;
        }
        if (javaIds[id] !== true) {
            return null;
        }
        let format = TimeZone.cache.formats[id];
        if (format === undefined) {
            try {
                format = new Intl.DateTimeFormat("en-US", {timeZone: id, calendar: "gregory", numberingSystem: "latn",
                    hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
                    hour: "numeric", minute: "numeric", second: "numeric"});
            } catch (ex) {
                // RangeError: a Java id the browser's zone data lacks (none in Node 24.16's): Java's zone, read here as GMT
                format = null;
            }
            TimeZone.cache.formats[id] = format;
        }
        return format;
    }

    /**
     * Returns the fixed-offset zone of the custom id <code>id</code>, or null when it is not one.
     * Adapted from java.util.TimeZone.parseCustomTimeZone and sun.util.calendar.ZoneInfoFile.toCustomID (OpenJDK 21)
     */
    private static parseCustomTimeZone(id: string): TimeZone | null {
        const length = id.length;
        if (length < 5 || id.indexOf("GMT") !== 0) {
            return null;
        }
        let index = 3;
        let negative = false;
        let c = id.charAt(index++);
        if (c === "-") {
            negative = true;
        } else if (c !== "+") {
            return null;
        }
        let hours = 0;
        let minutes = 0;
        let num = 0;
        let countDelim = 0;
        let len = 0;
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
        const offset = hours * 3600 + minutes * 60 + num;
        const twoDigits = (value: number): string => (value < 10 ? "0" : "") + value;
        const customId = "GMT" + (negative ? "-" : "+") + twoDigits(hours) + ":" + twoDigits(minutes)
            + (num !== 0 ? ":" + twoDigits(num) : "");
        // 0 - x, not -x: "GMT-00:00" is offset 0, not -0, as Java's int
        return new TimeZone(customId, null, negative ? 0 - offset * 1000 : offset * 1000);
    }

    /**
     * Returns the milliseconds since the Epoch of the given fields read in the UTC zone, each out of its range carried into the
     * others (a month 12 is January of the next year, a day 0 the last day of the month before).
     */
    private static getUTCTime(year: number, month: number, dayOfMonth: number, hourOfDay: number, minute: number, second: number, millisecond: number): number {
        const date = new Date(0);
        date.setUTCFullYear(year, month, dayOfMonth);
        date.setUTCHours(hourOfDay, minute, second, millisecond);
        return date.getTime();
    }

    /**
     * Returns the id of this zone.
     * Adapted from java.util.TimeZone.getID
     */
    public getID(): string {
        return this.id;
    }

    /**
     * Returns the offset of this zone from UTC at the given time in milliseconds since the Epoch, daylight saving included.
     * Adapted from java.util.TimeZone.getOffset(long)
     */
    public getOffset(date: number): number {
        if (this.format == null) {
            return this.fixedOffset;
        }
        const parts = this.format.formatToParts(date);
        const fields: { [type: string]: number } = {};
        for (let i = 0; i < parts.length; i++) {
            fields[parts[i].type] = parseInt(parts[i].value, 10);
        }
        const seconds = date - (((date % 1000) + 1000) % 1000);
        return TimeZone.getUTCTime(fields["year"], fields["month"] - 1, fields["day"], fields["hour"], fields["minute"], fields["second"], 0) - seconds;
    }

    /**
     * Returns the raw offset of this zone from UTC in milliseconds, daylight saving not included, as Java's <code>getRawOffset()</code> does: the raw offset of the zone's
     * last rule, whatever the date (the parameter <code>date</code> is kept for the callers' symmetry with {@link #getDSTSavings(number)} and is not read). The browser's
     * zone data has no such field, so it is the smaller of the offsets on 1 January and 1 July of a far-future year (2100, after every change the data knows), where a zone
     * is in its last rule: the standard time of both hemispheres (a daylight saving time only adds to the offset).
     * Adapted from java.util.TimeZone.getRawOffset and sun.util.calendar.ZoneInfo.getRawOffset (OpenJDK 21)
     */
    public getRawOffset(date: number): number {
        if (this.format == null) {
            return this.fixedOffset;
        }
        const january = this.getOffset(Date.UTC(TimeZone.RULE_YEAR, 0, 1));
        const july = this.getOffset(Date.UTC(TimeZone.RULE_YEAR, 6, 1));
        return january < july ? january : july;
    }

    /**
     * Returns the daylight saving of this zone at the given time in milliseconds since the Epoch: its offset then less {@link #getRawOffset(number)}, so that the raw
     * offset and the saving always add up to the offset the zone had at that instant (<code>getOffset(date)</code>). Java's <code>Calendar.get(Calendar.DST_OFFSET)</code>
     * is the offset less the raw offset of that time, which the browser's zone data does not give (it has no daylight saving flag): the two differ where the standard
     * offset changed (Moscow in 2011 and 2014, Samoa in 2011) or the saving is not a summer hour, then the saving here also makes up for the difference of the raw offsets.
     * Adapted from java.util.GregorianCalendar.computeFields (DST_OFFSET) and sun.util.calendar.ZoneInfo.getOffsets (OpenJDK 21)
     */
    public getDSTSavings(date: number): number {
        return this.getOffset(date) - this.getRawOffset(date);
    }

    /**
     * Returns the milliseconds since the Epoch of the given wall time of this zone, as a lenient GregorianCalendar of this zone
     * computes it once the year, the month (0-11), the day of month, the hour of day, the minute, the second and the millisecond
     * are set: a field out of its range is carried into the others; a wall time a daylight saving change skips (in the gap) is
     * read with the offset before the change, so it moves forward by the gap, and a wall time it repeats (in the overlap) is read
     * with the offset after it, the later of the two instants. Java's rule: the offset after a change applies from the wall time
     * of the change plus that offset on.
     * Adapted from java.util.GregorianCalendar.computeTime and sun.util.calendar.ZoneInfo.getOffsetsByWall
     */
    public computeTime(year: number, month: number, dayOfMonth: number, hourOfDay: number, minute: number, second: number, millisecond: number): number {
        const wallTime = TimeZone.getUTCTime(year, month, dayOfMonth, hourOfDay, minute, second, millisecond);
        if (this.format == null) {
            return wallTime - this.fixedOffset;
        }
        // An offset is less than a day: the offsets a day before and a day after the wall time read as UTC frame its change, if any
        const day = 24 * 3600 * 1000;
        const offsetAfter = this.getOffset(wallTime + day);
        if (this.getOffset(wallTime - offsetAfter) === offsetAfter) {
            return wallTime - offsetAfter;
        } else {
            return wallTime - this.getOffset(wallTime - day);
        }
    }
}
