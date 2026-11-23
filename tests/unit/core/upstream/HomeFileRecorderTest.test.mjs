/*
 * HomeFileRecorderTest.java 28 aout 2006
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify it under
 * the terms of the GNU General Public License as published by the Free Software
 * Foundation; either version 2 of the License, or (at your option) any later
 * version.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
 * FOR A PARTICULAR PURPOSE. See the GNU General Public License for more
 * details.
 *
 * You should have received a copy of the GNU General Public License along with
 * this program; if not, write to the Free Software Foundation, Inc., 59 Temple
 * Place, Suite 330, Boston, MA 02111-1307 USA
 */

// Port of one scenario of upstream's test/com/eteks/sweethome3d/junit/HomeFileRecorderTest.java (Sweet Home 3D 7.5; the original is
// committed under tests/unit/upstream-junit/, with the resource the scenario reads, resources/homeTest.xml, byte-identical):
// testReadXMLFile, with upstream's expected values; the GPL notice above is the one of the Java file. testWriteReadHome,
// testXMLEntryConsistency and testRepairedFile are not ported (they write and read .sh3d archives with Java's HomeFileRecorder, a
// desktop file API with no counterpart in the core: docs/FORK.md, "Upstream JUnit tests").
//
// What differs: upstream reads the XML file with HomeFileRecorder.readHome(path); the JS edition reads home XML with HomeXMLHandler
// run by the SAX parser (HomeRecorder.js, parseHomeXMLEntry), so the file is read here and parsed that way. The preferences are
// tests/unit/support/test-preferences.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCore, plain } from '../../support/core.mjs';
import { javaDefaultPreferences } from '../../support/test-preferences.mjs';

const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });
const { HomeXMLHandler, SAXParser } = page;
const HOME_TEST_XML = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'upstream-junit', 'resources', 'homeTest.xml');

// HomeFileRecorderTest.java:200-206 (testReadXMLFile: "Test direct reading of a XML file")
test('testReadXMLFile', () => {
  const handler = new HomeXMLHandler(javaDefaultPreferences(page));
  handler.homeUrl = 'test://homeTest.xml';
  new SAXParser(handler, handler, handler, handler, handler).parseString(fs.readFileSync(HOME_TEST_XML, 'utf8'));
  const home = handler.getHome();
  assert.equal(plain(home.getFurniture()).length, 2, 'Incorrect furniture count');
  assert.equal(plain(home.getWalls()).length, 4, 'Incorrect walls count');
});
