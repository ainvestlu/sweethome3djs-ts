// Defects 568 and 569 (docs/FORK.md): the page read a Home.xml through jsXmlSaxParser.
// 568: HomeRecorder.parseHomeXMLEntry replaced every ' of the document by " before parsing, so a raw apostrophe in a text or in a
//   double-quoted value was corrupted (a name "it's" made the document refuse, a label "l'etoile" read l"etoile).
// 569: jsXmlSaxParser kept a raw tab, line feed or carriage return of an attribute value; XML 1.0 (3.3.3, attribute-value
//   normalisation) reads each as one space, as OpenJDK 21 does (tests/unit/fixtures/xml/events.txt, input/ok-whitespace.xml).
// The entities of a text or an attribute value were decoded once by the old chain of .replace calls and are decoded once by
// XmlReader: the last tests pin that the handler does not decode them a second time (a literal "&amp;lt;" is the text "&lt;",
// XML 1.0 4.4, and what OpenJDK 21 reads: events.txt, the "&amp;" inputs; HomeXMLHandler.java at bb90e71:534-536 stores
// attributes.getValue(i) as the parser gives it).
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadCore } from '../support/core.mjs';
import { exportHomeXml, loadGoldenPage, catalogPiece, HOME_URL } from './golden/homes.mjs';

const page = loadGoldenPage();

const DAE = `<?xml version="1.0" encoding="utf-8"?>
<COLLADA xmlns="http://www.collada.org/2005/11/COLLADASchema" version="1.4.1">
  <asset><unit meter="0.01" name="centimeter"/><up_axis>Y_UP</up_axis></asset>
  <library_geometries>
    <geometry id="g1" name="Pi&#232;ce &amp; 1">
      <mesh>
        <source id="pos"><float_array id="pos-a" count="9">0 0 0  1 0 0  0 1 0</float_array>
          <technique_common><accessor source="#pos-a" count="3" stride="3"><param name="X" type="float"/><param name="Y" type="float"/><param name="Z" type="float"/></accessor></technique_common></source>
        <vertices id="v"><input semantic="POSITION" source="#pos"/></vertices>
        <triangles count="1"><input semantic="VERTEX" source="#v" offset="0"/><p>0 1 2</p></triangles>
      </mesh>
    </geometry>
  </library_geometries>
  <library_visual_scenes><visual_scene id="s"><node id="n" name="n"><instance_geometry url="#g1"/></node></visual_scene></library_visual_scenes>
  <scene><instance_visual_scene url="#s"/></scene>
</COLLADA>`;

// every character XML escapes, an accent, ñ, a literal entity and a doubled one
const TEXT = `it's "q" & <b> > é ñ &amp;lt; &lt; &#233;`;

function buildHome() {
  const home = new page.Home(250);
  home.setName(TEXT);
  home.setProperty('note', TEXT);
  home.addLabel(new page.Label('label-1', TEXT, 10, 20));
  const piece = new page.HomePieceOfFurniture('piece-1', catalogPiece(page, { id: 'x#box', name: 'Box', width: 10, depth: 10, height: 10 }));
  piece.setName(TEXT);
  piece.setDescription(TEXT);
  home.addPieceOfFurniture(piece);
  return home;
}

/** Runs HomeRecorder.parseHomeXMLEntry on `xml`; returns the home or the error the observer was told. */
function parseEntry(xml) {
  const recorder = Object.create(page.HomeRecorder.prototype);
  const calls = { home: null, error: null };
  recorder.parseHomeXMLEntry({ name: 'Home.xml', asText: () => xml }, null, HOME_URL, {
    homeLoaded: (home) => { calls.home = home; },
    homeError: (ex) => { calls.error = ex; },
  });
  return calls;
}

test('a home whose name, label, piece and property hold \' " & < > accents and &amp;lt; reads back as written (defect 568)', () => {
  const calls = parseEntry(exportHomeXml(page, buildHome()));
  assert.equal(calls.error, null);
  const home = calls.home;
  assert.equal(home.getName(), TEXT);
  assert.equal(home.getProperty('note'), TEXT);
  assert.equal(home.getLabels()[0].getText(), TEXT);
  assert.equal(home.getFurniture()[0].getName(), TEXT);
  assert.equal(home.getFurniture()[0].getDescription(), TEXT);
});

test('a raw apostrophe in a text or in a double-quoted value stays one (defect 568)', () => {
  // a document written by another program (Java's XMLWriter escapes only what it must): the apostrophe is not a delimiter there
  const calls = parseEntry(`<?xml version="1.0"?><home version="7400" name="it's">
<label x="1" y="2"><text>l'étoile d'or</text></label></home>`);
  assert.equal(calls.error, null);
  assert.equal(calls.home.getName(), "it's");
  assert.equal(calls.home.getLabels()[0].getText(), "l'étoile d'or");
});

test('a single-quoted value holding a double quote and &apos; reads as written (defect 568)', () => {
  const calls = parseEntry(`<?xml version='1.0'?><home version='7400' name='say "a" &apos;b&apos;'/>`);
  assert.equal(calls.error, null);
  assert.equal(calls.home.getName(), `say "a" 'b'`);
});

test('a raw tab, line feed or carriage return in an attribute value reads as one space, a reference as itself (defect 569)', () => {
  // XML 1.0 3.3.3: normalised before the references are expanded; &#9; &#10; &#13; stay the character they name
  const calls = parseEntry('<?xml version="1.0"?><home version="7400" name="a\tb\nc\r\nd\re&#9;f&#10;g"/>');
  assert.equal(calls.error, null);
  assert.equal(calls.home.getName(), 'a b c d e\tf\ng');
});

test('a text and an attribute value holding the characters &amp;lt; read as &lt;, not <', () => {
  const calls = parseEntry(`<?xml version="1.0"?><home version="7400" name="a&amp;lt;b &amp;amp; c">
<label x="1" y="2"><text>t&amp;lt;u&amp;amp;v</text></label></home>`);
  assert.equal(calls.error, null);
  assert.equal(calls.home.getName(), 'a&lt;b &amp; c');
  assert.equal(calls.home.getLabels()[0].getText(), 't&lt;u&amp;v');
});

test('HomeXMLHandler fed by XmlReader keeps a literal &amp;lt; as &lt; in a text and in an attribute', () => {
  const handler = new page.HomeXMLHandler();
  handler.homeUrl = HOME_URL;
  page.XmlReader.parse(`<?xml version="1.0"?><home version="7400" name="a&amp;lt;b &lt;&amp;&gt;">
<label x="1" y="2"><text>t&amp;lt;u</text></label></home>`, handler);
  assert.equal(handler.getHome().getName(), 'a&lt;b <&>');
  assert.equal(handler.getHome().getLabels()[0].getText(), 't&lt;u');
});

test('a COLLADA model with a reference in a name and a triangle still loads through DAELoader.parseEntryScene', () => {
  // a hand-written COLLADA 1.4.1 file (no .dae is in the repository, tests/unit/fixtures/xml/input/ok-collada.xml is its shape)
  const daePage = loadCore({ application: ['scene3d.js', 'CoreTools.js', 'ModelLoader.js', 'DAELoader.js'] });
  const loader = Object.create(daePage.DAELoader.prototype);
  const scene = loader.parseEntryScene(DAE, 'model.dae', null, null, null, () => {});
  assert.equal(scene.getChildren().length, 1);
  assert.equal(scene.getChildren()[0].getChildren().length, 1);
});
