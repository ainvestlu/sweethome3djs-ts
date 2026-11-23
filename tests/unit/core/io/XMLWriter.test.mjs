// Unit tests of the core's XMLWriter (sh3djs/src/core/io/XMLWriter.ts) against the Java it was converted from.
// Expected values: XMLWriter.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/XMLWriter.java`), cited XW:<line>.
// The constructor is @Replace'd by upstream's JS edition (adapter SweetHome3DJSweetAdapter.java:309-313, `this.out = out; this.out.write(
// "<?xml version='1.0'?>\n")`): it takes the page's StringWriter (core.js) instead of an OutputStream.
//
// A JS number cannot say whether it stands for a Java int, long or float, so the overloaded names reach one branch per argument
// count (the audit lists them: writeLongAttribute(String,long) reaches the Long variant, writeFloatAttribute(String,float) the
// Float one); the values below are the ones both Java overloads write the same way. A float with a whole value is written "5" by
// the JS edition and "5.0" by Java (Float.toString): the JS number has lost its type, upstream's edition does the same and the
// XML is read back by parseFloat, so the tests use fractional values.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../../support/core.mjs';

const page = loadCore({ application: ['CoreTools.js'] });
const { XMLWriter, StringWriter } = page;

const HEADER = "<?xml version='1.0'?>\n";

/** A writer with an open element <e>, and what it has written so far. */
function open() {
  const out = new StringWriter();
  const writer = new XMLWriter(out);
  writer.writeStartElement('e');
  return { out, writer };
}

test('XMLWriter(OutputStream) writes the XML declaration to its output (XW:41-44, adapter @Replace)', () => {
  const out = new StringWriter();
  const writer = new XMLWriter(out);
  assert.equal(out.toString(), HEADER);
  assert.equal(writer.out, out);
});

test('writeAttribute(String, String) writes the attribute in single quotes with the entities replaced (XW:93-95, 217-219)', () => {
  const { out, writer } = open();
  writer.writeAttribute('a', "x&y<z'w\"v\nu");
  // XW:217-219: & < ' " and the line feed
  assert.equal(out.toString(), `${HEADER}<e a='x&amp;y&lt;z&apos;w&quot;v&#10;u'`);
});

test('writeAttribute(String, String, String) skips a value equal to the default (XW:101-107)', () => {
  const { out, writer } = open();
  writer.writeAttribute('same', 'x', 'x');
  writer.writeAttribute('differs', 'x', 'y');
  writer.writeAttribute('nulls', null, null); // XW:102: (value != null || value != defaultValue) is false for two nulls
  writer.writeAttribute('vsnull', 'x', null); // XW:103: !value.equals(null)
  assert.equal(out.toString(), `${HEADER}<e differs='x' vsnull='x'`);
});

test('writeIntegerAttribute(String, int) writes the value (XW:112-114)', () => {
  const { out, writer } = open();
  writer.writeIntegerAttribute('a', 0);
  writer.writeIntegerAttribute('b', -12);
  assert.equal(out.toString(), `${HEADER}<e a='0' b='-12'`);
});

test('writeIntegerAttribute(String, int, int) skips the default value (XW:120-124)', () => {
  const { out, writer } = open();
  writer.writeIntegerAttribute('same', 5, 5);
  writer.writeIntegerAttribute('differs', 6, 5);
  assert.equal(out.toString(), `${HEADER}<e differs='6'`);
});

test('writeLongAttribute(String, long) writes the value, zero included (XW:130-132)', () => {
  const { out, writer } = open();
  writer.writeLongAttribute('a', 0);
  writer.writeLongAttribute('b', 1234567890123);
  assert.equal(out.toString(), `${HEADER}<e a='0' b='1234567890123'`);
});

test('writeLongAttribute(String, Long) writes the value and skips null (XW:138-142)', () => {
  const { out, writer } = open();
  writer.writeLongAttribute('none', null);
  writer.writeLongAttribute('some', 42);
  assert.equal(out.toString(), `${HEADER}<e some='42'`);
});

test('writeFloatAttribute(String, float) writes the value (XW:148-150)', () => {
  const { out, writer } = open();
  writer.writeFloatAttribute('a', 12.5);
  writer.writeFloatAttribute('b', -0.25);
  assert.equal(out.toString(), `${HEADER}<e a='12.5' b='-0.25'`);
});

test('writeFloatAttribute(String, float, float) skips the default value (XW:156-160)', () => {
  const { out, writer } = open();
  writer.writeFloatAttribute('same', 1.5, 1.5);
  writer.writeFloatAttribute('differs', 2.5, 1.5);
  assert.equal(out.toString(), `${HEADER}<e differs='2.5'`);
});

test('writeFloatAttribute(String, Float) writes the value and skips null (XW:166-170)', () => {
  const { out, writer } = open();
  writer.writeFloatAttribute('none', null);
  writer.writeFloatAttribute('some', 7.75);
  assert.equal(out.toString(), `${HEADER}<e some='7.75'`);
});

test('write(int) writes the character as the text of the element, closing the start tag (XW:224-226, 205-212)', () => {
  const { out, writer } = open();
  writer.write(60); // '<': replaced by its entity (XW:211, 217-219)
  writer.write(65);
  writer.writeEndElement();
  // XW:205-211: the start tag is closed once, an element with text has no indentation before its end tag
  assert.equal(out.toString(), `${HEADER}<e>&lt;A</e>`);
});

test('write(char[], int, int) writes length characters from the offset (XW:231-233)', () => {
  const { out, writer } = open();
  writer.write(pageArray(page, ['a', '&', 'c', 'd']), 1, 2);
  writer.writeEndElement();
  assert.equal(out.toString(), `${HEADER}<e>&amp;c</e>`);
});

test('write(String, int, int) writes length characters from the offset (XW:238-240)', () => {
  const { out, writer } = open();
  writer.write('hello world', 6, 5);
  writer.writeEndElement();
  assert.equal(out.toString(), `${HEADER}<e>world</e>`);
});
