// Unit tests of the core's ObjectXMLExporter (sh3djs/src/core/io/ObjectXMLExporter.ts) against the Java it was converted from.
// Expected values: ObjectXMLExporter.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/ObjectXMLExporter.java`),
// cited OXE:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';

const page = loadCore({ application: ['CoreTools.js'] });
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException
const { ObjectXMLExporter, XMLWriter, StringWriter, Wall, Home, HomePieceOfFurniture, CatalogPieceOfFurniture } = page;

const HEADER = "<?xml version='1.0'?>\n";

function newWriter() {
  const out = new StringWriter();
  return { out, writer: new XMLWriter(out) };
}

/** An exporter that records the order of its overridable steps (OXE:35-40) and writes one attribute and one child. */
class RecordingExporter extends ObjectXMLExporter {
  constructor() {
    super();
    this.calls = [];
  }
  writeAttributes(writer, object) {
    this.calls.push(['writeAttributes', writer, object]);
    writer.writeAttribute('kind', 'recorded');
  }
  writeChildren(writer, object) {
    this.calls.push(['writeChildren', writer, object]);
    writer.writeStartElement('child');
    writer.writeEndElement();
  }
}

test('ObjectXMLExporter() makes an exporter whose attributes and children are empty', () => {
  // OXE:28 (the implicit constructor of the abstract class); OXE:59-60 and 65-66: empty bodies
  const exporter = new ObjectXMLExporter();
  const { out, writer } = newWriter();
  writer.writeStartElement('e');
  exporter.writeAttributes(writer, new Wall(0, 0, 1, 0, 1, 1));
  exporter.writeChildren(writer, new Wall(0, 0, 1, 0, 1, 1));
  writer.writeEndElement();
  assert.equal(out.toString(), `${HEADER}<e/>`);
});

test('ObjectXMLExporter.writeAttributes(XMLWriter, Object) writes nothing by default (OXE:59-60)', () => {
  const { out, writer } = newWriter();
  writer.writeStartElement('e');
  new ObjectXMLExporter().writeAttributes(writer, {});
  assert.equal(out.toString(), `${HEADER}<e`);
});

test('ObjectXMLExporter.writeChildren(XMLWriter, Object) writes nothing by default (OXE:65-66)', () => {
  const { out, writer } = newWriter();
  writer.writeStartElement('e');
  new ObjectXMLExporter().writeChildren(writer, {});
  assert.equal(out.toString(), `${HEADER}<e`);
});

test('ObjectXMLExporter.writeElement(XMLWriter, Object) writes the tag, the attributes, the children, then the end (OXE:35-40)', () => {
  const exporter = new RecordingExporter();
  const { out, writer } = newWriter();
  const wall = new Wall(0, 0, 1, 0, 1, 1);
  exporter.writeElement(writer, wall);
  assert.equal(out.toString(), `${HEADER}<wall kind='recorded'>\n  <child/>\n</wall>`);
  assert.deepEqual(exporter.calls.map((c) => c[0]), ['writeAttributes', 'writeChildren']);
  assert.ok(exporter.calls.every((c) => c[1] === writer && c[2] === wall));
});

test('ObjectXMLExporter.writeElement tags the element with the simple class name, first letter lower case, without Home (OXE:48-55)', () => {
  const tagOf = (object) => {
    const { out, writer } = newWriter();
    new ObjectXMLExporter().writeElement(writer, object);
    return out.toString().slice(HEADER.length);
  };
  assert.equal(tagOf(new Wall(0, 0, 1, 0, 1, 1)), '<wall/>');
  // OXE:51: "Home" alone keeps its name
  assert.equal(tagOf(new Home()), '<home/>');
  // OXE:51-53: HomePieceOfFurniture loses its prefix
  const piece = new HomePieceOfFurniture(new CatalogPieceOfFurniture('p', null, null, 1, 1, 1, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));
  assert.equal(tagOf(piece), '<pieceOfFurniture/>');
});

test('ObjectXMLExporter.writeElement tags an object of a class outside the core with the simple name of its class (OXE:48, 53)', () => {
  // OXE:48: object.getClass().getSimpleName(); printed by OpenJDK 21: an ObjectXMLExporter<String> writes "text" as <string/>
  const { out, writer } = newWriter();
  new ObjectXMLExporter().writeElement(writer, 'text');
  assert.equal(out.toString().slice(HEADER.length), '<string/>');
});

test('ObjectXMLExporter.writeElement(XMLWriter, null) throws NullPointerException before writing anything (OXE:36, 48)', () => {
  // OXE:36 evaluates getTag(object) before it starts the element, and OXE:48 reads the class of null; printed by OpenJDK 21:
  // NullPointerException 'Cannot invoke "Object.getClass()" because "object" is null', nothing written
  const { out, writer } = newWriter();
  assert.throws(() => new ObjectXMLExporter().writeElement(writer, null), PageTypeError);
  assert.equal(out.toString(), HEADER);
});
