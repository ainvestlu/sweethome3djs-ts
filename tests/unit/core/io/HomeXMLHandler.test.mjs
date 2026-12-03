// Unit tests of the core's HomeXMLHandler (sh3djs/src/core/io/HomeXMLHandler.ts) against the Java it was converted from.
// Expected values: HomeXMLHandler.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/HomeXMLHandler.java`),
// cited HXH:<line>.
//
// These tests settle four calls the signature audit could not decide from the types (docs/AUDIT.md, "Unverified calls"): the
// handler reads the attributes of an element into a map typed any, so the audit cannot type the values createPrint,
// createTextStyle, createTexture and createMaterial pass to the HomePrint, TextStyle, CatalogTexture and HomeMaterial
// constructors. Each test parses a Home.xml through the page's SAX parser, as HomeRecorder.js does, and checks that every
// attribute landed in the field the Java constructor gives it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadCore, pageArray } from '../../support/core.mjs';
import { isNullAccess } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
page.Locale.setDefault('en');
const { HomeXMLHandler, SAXParser, HomePrint, TextStyle } = page;

// HomeXMLHandler's constructor takes the preferences (HXH:509); the default one builds a
// DefaultUserPreferences, which the harness does not load
class TestPreferences extends page.UserPreferences {}

const XML = `<?xml version="1.0"?>
<home version="7400" wallHeight="250">
  <print paperOrientation="LANDSCAPE" paperWidth="842" paperHeight="595" paperTopMargin="54" paperLeftMargin="36"
      paperBottomMargin="72" paperRightMargin="18" furniturePrinted="false" planScale="0.5" headerFormat="Header $name"
      footerFormat="Page $pageNumber"/>
  <pieceOfFurniture name="Box" x="50" y="60" width="100" depth="80" height="70" model="test://box.obj" icon="test://box.png">
    <material name="Wood" key="wood" color="FF112233" shininess="0.25">
      <texture catalogId="oak-1" name="Oak" creator="AInvest" image="test://oak.png" width="40" height="30"/>
    </material>
  </pieceOfFurniture>
  <label x="10" y="20"><text>Left</text><textStyle fontName="Arial" fontSize="18" bold="true" alignment="LEFT"/></label>
  <label x="10" y="40"><text>Unknown alignment</text><textStyle fontSize="12" italic="true" alignment="NOWHERE"/></label>
</home>`;

/** The home read from XML by HomeXMLHandler, as HomeRecorder.js parseHomeXMLEntry runs it (SAXParser of jsXmlSaxParser). */
function readHome(xml) {
  const handler = new HomeXMLHandler(new TestPreferences());
  handler.homeUrl = 'test://home.sh3d';
  new SAXParser(handler, handler, handler, handler, handler).parseString(xml);
  return handler.getHome();
}

const home = readHome(XML);

test('createPrint passes the print attributes to the 13-argument HomePrint constructor (HXH:1048-1072)', () => {
  // HXH:1059-1071: paperOrientation, the 6 sizes, !"false".equals(...) for the 3 printed flags, the optional plan scale, the
  // header and footer formats
  const print = home.getPrint();
  assert.equal(print.getPaperOrientation(), HomePrint.PaperOrientation.LANDSCAPE);
  assert.deepEqual([print.getPaperWidth(), print.getPaperHeight(), print.getPaperTopMargin(), print.getPaperLeftMargin(),
    print.getPaperBottomMargin(), print.getPaperRightMargin()], [842, 595, 54, 36, 72, 18]);
  assert.equal(print.isFurniturePrinted(), false);
  assert.equal(print.isPlanPrinted(), true);
  assert.equal(print.isView3DPrinted(), true);
  assert.equal(print.getPlanScale(), 0.5);
  assert.equal(print.getHeaderFormat(), 'Header $name');
  assert.equal(print.getFooterFormat(), 'Page $pageNumber');
  // HomePrint.java:56-70: the 13-argument constructor passes null printed levels
  assert.equal(print.getPrintedLevels(), null);
});

test('createTextStyle passes the style attributes to TextStyle(String, float, boolean, boolean, Alignment) (HXH:1773-1790)', () => {
  // HXH:1784-1788: fontName, fontSize, "true".equals(bold), "true".equals(italic), the alignment
  const [left, unknown] = home.getLabels();
  const style = left.getStyle();
  assert.deepEqual([style.getFontName(), style.getFontSize(), style.isBold(), style.isItalic(), style.getAlignment()],
    ['Arial', 18, true, false, TextStyle.Alignment.LEFT]);
  // HXH:1775-1782: an unknown alignment name leaves CENTER (Alignment.valueOf throws, the exception is ignored). In the TS the
  // name gives undefined, which the dispatcher hands to the 4-argument shape, whose alignment is CENTER: the same style
  const other = unknown.getStyle();
  assert.deepEqual([other.getFontName(), other.getFontSize(), other.isBold(), other.isItalic(), other.getAlignment()],
    [null, 12, false, true, TextStyle.Alignment.CENTER]);
});

test('createTexture passes the texture attributes to CatalogTexture(String, String, Content, float, float, String) (HXH:1795-1818)', () => {
  // HXH:1797-1803: catalogId, name, the image content, width, height, creator; HXH:1804-1817: the HomeTexture defaults
  const texture = home.getFurniture()[0].getModelMaterials()[0].getTexture();
  assert.equal(texture.getCatalogId(), 'oak-1');
  assert.equal(texture.getName(), 'Oak');
  assert.equal(texture.getCreator(), 'AInvest');
  assert.equal(texture.getImage().getURL(), 'test://oak.png');
  assert.equal(texture.getWidth(), 40);
  assert.equal(texture.getHeight(), 30);
  assert.deepEqual([texture.getXOffset(), texture.getYOffset(), texture.getAngle(), texture.getScale()], [0, 0, 0, 1]);
  assert.equal(texture.isFittingArea(), false);
  assert.equal(texture.isLeftToRightOriented(), true);
});

test('createMaterial passes the material attributes to HomeMaterial(String, String, Integer, HomeTexture, Float) (HXH:1824-1833)', () => {
  // HXH:1826-1831: name, key, the optional color (HXH:1847-1858: (int)Long.parseLong("FF112233", 16) = 0xFF112233 - 2^32),
  // the texture read inside the element, the optional shininess
  const material = home.getFurniture()[0].getModelMaterials()[0];
  assert.equal(material.getName(), 'Wood');
  assert.equal(material.getKey(), 'wood');
  assert.equal(material.getColor(), 0xFF112233 - 2 ** 32);
  assert.equal(material.getTexture().getName(), 'Oak');
  assert.equal(material.getShininess(), 0.25);
});

// ---- Unknown enum names (docs/AUDIT.md, defect "unknown enum values"; fixed after the conversion) -------------------------
// HXH:991, 1011, 1027, 1055, 1143, 1608, 1616, 1624, 1649, 1657, 1779 read an enum with Enum.valueOf, which throws
// IllegalArgumentException for a name that is not a constant; every one of the 11 places catches it ("Ignore malformed enum
// constant", HXH:992-994 and the like) and keeps the default. A TS numeric enum answers `E[name]` for a reverse-mapped number
// ("0" gives the string of constant 0) and for inherited keys ("constructor"), neither of which is a constant.
const UNKNOWN_NAMES = ['NOWHERE', '0', 'constructor'];

function parseHome(body) {
  return readHome(`<?xml version="1.0"?><home version="7400">${body}</home>`);
}

test('an unknown drawingMode, photoAspectRatio or videoAspectRatio leaves the default (HXH:988-995, 1008-1015, 1024-1031)', () => {
  const defaults = parseHome('<environment/>').getEnvironment();
  // HXH:1024-1031: a valid videoAspectRatio is set (HE:554-564), including a non-default one
  const known = parseHome('<environment drawingMode="OUTLINE" photoAspectRatio="RATIO_16_9" videoAspectRatio="RATIO_16_9"/>')
    .getEnvironment();
  assert.deepEqual([known.getDrawingMode(), known.getPhotoAspectRatio(), known.getVideoAspectRatio()],
    [page.HomeEnvironment.DrawingMode.OUTLINE, page.AspectRatio.RATIO_16_9, page.AspectRatio.RATIO_16_9]);
  assert.equal(parseHome('<environment videoAspectRatio="RATIO_24_10"/>').getEnvironment().getVideoAspectRatio(),
    page.AspectRatio.RATIO_24_10);
  // FREE_RATIO has no value: setVideoAspectRatio throws IllegalArgumentException (HE:556-558), which HXH:1028 ignores
  assert.equal(parseHome('<environment videoAspectRatio="FREE_RATIO"/>').getEnvironment().getVideoAspectRatio(),
    page.AspectRatio.RATIO_4_3);
  for (const name of UNKNOWN_NAMES) {
    const env = parseHome(`<environment drawingMode="${name}" photoAspectRatio="${name}" videoAspectRatio="${name}"/>`)
      .getEnvironment();
    assert.equal(env.getDrawingMode(), defaults.getDrawingMode(), name);
    assert.equal(env.getPhotoAspectRatio(), defaults.getPhotoAspectRatio(), name);
    assert.equal(env.getVideoAspectRatio(), defaults.getVideoAspectRatio(), name);
  }
});

test('an unknown paperOrientation leaves PORTRAIT and the home still loads (HXH:1048-1058)', () => {
  const print = (orientation) => parseHome(`<print paperOrientation="${orientation}" paperWidth="842" paperHeight="595"
      paperTopMargin="1" paperLeftMargin="2" paperBottomMargin="3" paperRightMargin="4"/>`).getPrint();
  assert.equal(print('LANDSCAPE').getPaperOrientation(), page.HomePrint.PaperOrientation.LANDSCAPE);
  for (const name of ['SIDEWAYS', ...UNKNOWN_NAMES]) {
    const p = print(name);
    assert.equal(p.getPaperOrientation(), page.HomePrint.PaperOrientation.PORTRAIT, name);
    assert.equal(p.getPaperWidth(), 842, name);
  }
});

test('an unknown lens leaves PINHOLE (HXH:1140-1147)', () => {
  const lens = (name) => parseHome(`<camera attribute="cameraPath" lens="${name}" x="1" y="2" z="3" yaw="0" pitch="0"
      fieldOfView="1"/>`).getEnvironment().getVideoCameraPath()[0].getLens();
  assert.equal(lens('SPHERICAL'), page.Camera.Lens.SPHERICAL);
  for (const name of UNKNOWN_NAMES) {
    assert.equal(lens(name), page.Camera.Lens.PINHOLE, name);
  }
});

test('an unknown capStyle, joinStyle, dashStyle, startArrowStyle or endArrowStyle leaves the Polyline default (HXH:1605-1660)', () => {
  const polyline = (attributes) => parseHome(`<polyline thickness="2" ${attributes}><point x="0" y="0"/><point x="10" y="0"/>
      </polyline>`).getPolylines()[0];
  const defaults = polyline('');
  const known = polyline('capStyle="ROUND" joinStyle="CURVED" dashStyle="DOT" startArrowStyle="DISC" endArrowStyle="OPEN"');
  assert.deepEqual([known.getCapStyle(), known.getJoinStyle(), known.getDashStyle(), known.getStartArrowStyle(),
    known.getEndArrowStyle()], [page.Polyline.CapStyle.ROUND, page.Polyline.JoinStyle.CURVED, page.Polyline.DashStyle.DOT,
    page.Polyline.ArrowStyle.DISC, page.Polyline.ArrowStyle.OPEN]);
  for (const name of UNKNOWN_NAMES) {
    const p = polyline(`capStyle="${name}" joinStyle="${name}" dashStyle="${name}" startArrowStyle="${name}"
        endArrowStyle="${name}"`);
    assert.deepEqual([p.getCapStyle(), p.getJoinStyle(), p.getDashStyle(), p.getStartArrowStyle(), p.getEndArrowStyle()],
      [defaults.getCapStyle(), defaults.getJoinStyle(), defaults.getDashStyle(), defaults.getStartArrowStyle(),
        defaults.getEndArrowStyle()], name);
  }
});

test('an unknown alignment leaves CENTER (HXH:1775-1782)', () => {
  for (const name of UNKNOWN_NAMES) {
    const label = parseHome(`<label x="0" y="0"><text>t</text><textStyle fontSize="12" alignment="${name}"/></label>`)
      .getLabels()[0];
    assert.equal(label.getStyle().getAlignment(), TextStyle.Alignment.CENTER, name);
  }
});

test('HomeXMLHandler() builds its own DefaultUserPreferences (HXH:505-511)', () => {
  // HXH:505-507: this(null); HXH:510: preferences != null ? preferences : new DefaultUserPreferences(false, null)
  const handler = new HomeXMLHandler();
  assert.ok(handler.preferences instanceof page.DefaultUserPreferences);
  assert.ok(handler.preferences instanceof page.UserPreferences);
});

test('HomeXMLHandler(UserPreferences) keeps the given preferences (HXH:509-511)', () => {
  const preferences = new TestPreferences();
  assert.equal(new HomeXMLHandler(preferences).preferences, preferences);
  // null is the same as no argument (HXH:510)
  assert.ok(new HomeXMLHandler(null).preferences instanceof page.DefaultUserPreferences);
});

test('JoinedWall(Wall, String, String) stores the wall and the ids of its neighbours (HXH:2020-2036)', () => {
  const wall = new page.Wall(0, 0, 100, 0, 7.5, 250);
  const joined = new HomeXMLHandler.JoinedWall(wall, 'wall-a', null);
  assert.equal(joined.getWall(), wall); // HXH:2021, 2026-2028
  assert.equal(joined.getWallAtStartId(), 'wall-a'); // HXH:2022, 2030-2032
  assert.equal(joined.getWallAtEndId(), null); // HXH:2023, 2034-2036
});

test('startElement decodes every &quot; &lt; &gt; &amp; of an attribute value, &amp; last (HXH:535, defect 16)', () => {
  // HXH:534-536: Java stores attributes.getValue(i), every entity decoded by the SAX parser. jsXmlSaxParser leaves &quot; &lt;
  // &gt; &amp; undecoded, so upstream's adapter (SAXParserJSweetAdapter.java:63-67 at bb90e71, "Fix jsXmlSaxParser which doesn't
  // replace quot lt gt amp entities") appends .replace("&quot;", "\"").replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&"):
  // Java's String.replace(CharSequence, CharSequence) replaces every occurrence. Through that chain, &amp; decoded last, the raw
  // value 'say &quot;a&quot; &amp; &amp; &lt;b&gt;&lt;c&gt; &amp;quot;x&amp;lt;' gives 'say "a" & & <b><c> &quot;x&lt;' (an escaped
  // entity stays one entity, as an XML parser reads it)
  const raw = 'say &quot;a&quot; &amp; &amp; &lt;b&gt;&lt;c&gt; &amp;quot;x&amp;lt;';
  const decoded = 'say "a" & & <b><c> &quot;x&lt;';
  const read = readHome(`<?xml version="1.0"?>
<home version="7400" name="${raw}" wallHeight="250">
  <property name="note" value="${raw}"/>
  <pieceOfFurniture name="${raw}" description="${raw}" x="1" y="2" width="3" depth="4" height="5" model="test://m.obj" icon="test://i.png"/>
</home>`);
  assert.equal(read.getName(), decoded);
  assert.equal(read.getProperty('note'), decoded);
  assert.equal(read.getFurniture()[0].getName(), decoded);
  assert.equal(read.getFurniture()[0].getDescription(), decoded);
});

// ---- The same text read by OpenJDK 21 (Review Focus 2 and 4 of the io wave) ---------------------------------------------------
// tests/unit/fixtures/home-xml-handler/cases.txt holds Home.xml texts: every element with all its attributes and with only the
// required ones, malformed and unexpected ones (an unknown element or attribute, a missing required attribute, a reference to an
// unknown id, an element out of order, a duplicate id, a value that is not a number, a document whose root is not a home, two
// documents read by one handler, floats in Java's syntaxes and malformed ones) and homes whose elements come in other orders.
// java-output.txt is what OpenJDK 21 printed reading each with HomeXMLHandler.java of bb90e71 (the program is its "#" lines): the home's
// version and properties, the level each wall holds and the model rotation of each piece, then the home written back by
// HomeXMLExporter (each content as its URL), or the exception thrown, every line in order. Each test reads the same text with the
// page's SAX parser, as HomeRecorder.js does, prints the same way and compares every line, in order, each number as the text Java
// writes (Float.toString since the io wave's Task 5, which rounds the written values to floats: only a modelRotation value that is not
// a float prints its double, javaFloat below, so a model value that is not a float is seen there and nowhere else), but:
// - a decimal (price, valueAddedTaxPercentage) as a number: Big.js keeps no scale, so the core writes 12.5 where Java writes 12.50
//   (docs/FORK.md, "Findings left unfixed", the writeBigDecimalAttribute entry);
// - a camera time the text does not give is the clock's (Camera's default), in both;
// - a NullPointerException is the page's TypeError of a null access (isNullAccess), its message the runtime's (docs/TESTING.md,
//   "Java exceptions in the core");
//   any other exception has Java's class and message, and so has each cause.
const FIXTURES = new URL('../../fixtures/home-xml-handler/', import.meta.url);
const javaPage = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });
javaPage.Locale.setDefault('en');
const JavaPageTypeError = vm.runInContext('TypeError', javaPage);

/** The cases of a file: a "=== <name>" line then the text, as a map of name to text (comment lines "#" left out). */
function readCases(file) {
  const text = fs.readFileSync(new URL(file, FIXTURES), 'utf8').replace(/^#.*\n/gm, '');
  return new Map(text.split(/^=== /m).filter((c) => c).map((c) => [c.slice(0, c.indexOf('\n')), c.slice(c.indexOf('\n') + 1)]));
}
const CASES = readCases('cases.txt');
const JAVA_OUTPUT = readCases('java-output.txt');

/** Preferences with the patterns catalog of the Java program (two patterns), or without one. */
class PatternPreferences extends javaPage.UserPreferences {
  constructor(patterns) {
    super();
    if (patterns) {
      this.setPatternsCatalog(new javaPage.PatternsCatalog(pageArray(javaPage, [new javaPage.CatalogTexture('foreground', null, 10, 10),
        new javaPage.CatalogTexture('hatchUp', null, 10, 10)])));
    }
  }
}

/** The Java class of an exception thrown by the page: a SAXException, a bridge of src/core.js (its __classes) or a page's Error. */
function javaClassOf(ex) {
  if (ex instanceof javaPage.SAXException) {
    return 'org.xml.sax.SAXException';
  } else if (ex instanceof JavaPageTypeError && isNullAccess(ex.message)) {
    return 'java.lang.NullPointerException'; // only a null access: any other TypeError is no NullPointerException (falls through)
  } else if (ex.__classes !== undefined) {
    return ex.__classes[1];
  }
  for (const name of ['IllegalArgumentException', 'IllegalStateException']) {
    if (ex instanceof javaPage[name]) {
      return 'java.lang.' + name;
    }
  }
  return 'unexpected ' + ex;
}

/** An exception and its causes as the Java program prints them (a Java null message prints "null"). */
function describe(ex) {
  let text = `! ${javaClassOf(ex)}: ${ex.message === '' || ex.message === undefined ? null : ex.message}`;
  for (let cause = ex instanceof javaPage.SAXException ? ex.exception : ex.cause; cause != null; cause = cause.cause) {
    text += `\n!   cause ${javaClassOf(cause)}: ${cause.message === '' ? null : cause.message}`;
  }
  return text;
}

/** The properties of the home or of a home object, as the Java program prints them. */
function properties(owner, object) {
  const names = Array.from(object.getPropertyNames()).sort((a, b) => a === null ? -1 : b === null ? 1 : a < b ? -1 : a > b ? 1 : 0);
  return names.map((name) => {
    const value = object instanceof javaPage.Home ? object.getProperty(name)
      : object.isContentProperty(name) ? object.getContentProperty(name).getURL() : object.getProperty(name);
    return `@ ${owner} property ${name === null ? 'null' : `"${name}"`}=${value}\n`;
  }).join('');
}

/** A float as Java's Float.toString prints it, or "<double> (not a float)" for a number that is not a float. */
const javaFloat = (value) => Math.fround(value) === value || value !== value ? javaPage.Float.toString(value) : `${value} (not a float)`;

/** What the Java program prints for each document of a case, read by one handler. */
function readWithHandler(name, text) {
  const handler = new javaPage.HomeXMLHandler(new PatternPreferences(!name.endsWith('|nopatterns')));
  handler.homeUrl = 'test://home.sh3d';
  return text.split(/^---\n/m).map((document) => {
    try {
      new javaPage.SAXParser(handler, handler, handler, handler, handler).parseString(document);
      const home = handler.getHome();
      let output = `@ version ${home.getVersion()}\n${properties('home', home)}`;
      for (const wall of home.getWalls()) {
        output += properties('wall ' + wall.getId(), wall);
        output += `@ wall ${wall.getId()} level ${wall.getLevel() == null ? null : wall.getLevel().getName()}\n`;
      }
      for (const piece of home.getFurniture()) {
        const rotation = Array.from(piece.getModelRotation(), (row) => `[${Array.from(row, javaFloat).join(', ')}]`).join(', ');
        output += `@ piece ${piece.getName()} modelRotation [${rotation}]\n`;
      }
      try {
        const out = new javaPage.StringWriter();
        new javaPage.HomeXMLExporter().writeElement(new javaPage.XMLWriter(out), home);
        output += out.toString();
      } catch (ex) {
        output += describe(ex);
      }
      return output.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, 'UUID');
    } catch (ex) {
      return describe(ex);
    }
  });
}

/** A line as compared: a decimal as a number, a time the text does not give (in either quotes), a NullPointerException's message. */
function normalized(line, text) {
  return line.replace(/ (\w+)='([^']*)'/g, (attribute, name, value) => {
    if (name === 'time' && !text.includes(`time="${value}"`) && !text.includes(`time='${value}'`)) {
      return ` time='(clock)'`;
    } else if ((name === 'price' || name === 'valueAddedTaxPercentage') && /^-?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(value)) {
      return ` ${name}='${Number(value)}'`;
    }
    return attribute;
  }).replace(/^! java\.lang\.NullPointerException: .*$/, '! java.lang.NullPointerException');
}

test('the cases of cases.txt are those OpenJDK 21 read (java-output.txt), in the same order', () => {
  assert.deepEqual([...JAVA_OUTPUT.keys()], [...CASES.keys()].map((name) => name.replace(/\|.*/, '')));
});

for (const [name, text] of CASES) {
  test(`HomeXMLHandler reads "${name}" as OpenJDK 21 does (tests/unit/fixtures/home-xml-handler)`, () => {
    // each document's output ends with a line "---"
    const expected = JAVA_OUTPUT.get(name.replace(/\|.*/, '')).split(/^---\n/m).slice(0, -1)
      .map((document) => document.split('\n').filter((line) => line !== '').map((line) => normalized(line, text)));
    const actual = readWithHandler(name, text).map((document) => document.split('\n').filter((line) => line !== '')
      .map((line) => normalized(line, text)));
    assert.deepEqual(actual, expected);
  });
}

// ---- What the Java cases above cannot show -------------------------------------------------------------------------------------

/** The home the page's handler reads from the text of a case of cases.txt. */
function readCase(name) {
  const handler = new javaPage.HomeXMLHandler(new PatternPreferences(true));
  handler.homeUrl = 'test://home.sh3d';
  new javaPage.SAXParser(handler, handler, handler, handler, handler).parseString(CASES.get(name));
  return handler.getHome();
}

// The floats the cases "... in Java's syntaxes" hold, as Float.parseFloat reads them (rounded once to the nearest float: the text
// 1.0000000596046447753906250001 is just above the midpoint of the floats 1 and 1.0000001, and JavaScript's parseFloat gives the
// double 1.0000000596046448, which Math.fround would round to 1), printed by OpenJDK 21 in java-output.txt: the wall of "float
// attributes in Java's syntaxes" is written back <wall id='w' xStart='1.0000001' yStart='0.1' xEnd='8.0' yEnd='2.5' height='10.0'
// heightAtEnd='-0.0' thickness='7.5' arcExtent='1.0000001'/> in a home of wallHeight='250.5'.
const JAVA_MIDPOINT_ABOVE = Math.fround(1.0000001);

test('parseFloat reads a float attribute as Float.parseFloat does (HXH:1913-1924, defect 253)', () => {
  // HXH:1917: Float.parseFloat(value): the trimmed text, Java's suffixes and hexadecimal floats, rounded once to a float
  const home = readCase("float attributes in Java's syntaxes");
  assert.equal(home.getWallHeight(), Math.fround(250.5)); // wallHeight="250.5f" (HXH:904)
  const wall = home.getWalls()[0];
  assert.deepEqual([wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd(), wall.getThickness()],
    [JAVA_MIDPOINT_ABOVE, Math.fround(0.1), 8, 2.5, 7.5]);
  // a text Float.parseFloat refuses: SAXException("Invalid value for float attribute xStart") caused by its NumberFormatException
  // (HXH:1918-1919; java-output.txt, "float attribute not a number")
  assert.throws(() => readCase('float attribute not a number'), (ex) => ex instanceof javaPage.SAXException
    && ex.message === 'Invalid value for float attribute xStart' && ex.exception instanceof javaPage.NumberFormatException
    && ex.exception.message === 'For input string: "abc"');
});

test('parseOptionalFloat reads an optional float attribute as Float.parseFloat does (HXH:1900-1911, defect 254)', () => {
  const wall = readCase("float attributes in Java's syntaxes").getWalls()[0];
  // height="1e1", heightAtEnd="-0.0", arcExtent="1.0000000596046447753906250001" (HXH:1490-1492)
  assert.ok(Object.is(wall.getHeightAtEnd(), -0));
  assert.deepEqual([wall.getHeight(), wall.getArcExtent()], [10, JAVA_MIDPOINT_ABOVE]);
  // java-output.txt, "optional float not a number": SAXException("Invalid value for float attribute height") (HXH:1905-1906)
  assert.throws(() => readCase('optional float not a number'), (ex) => ex instanceof javaPage.SAXException
    && ex.message === 'Invalid value for float attribute height' && ex.exception instanceof javaPage.NumberFormatException);
});

test('a transformation matrix is read with Float.parseFloat (HXH:740-759, defect 255)', () => {
  // matrix="1.0000000596046447753906250001 0 0 0x1p1 0 1f 0 0 0 0 1 2.5d", written back by OpenJDK 21 as '1 0 0 2.0 0 1 0 0 0 0 1 2.5'
  // (floatToString writes 1 for a float within 1E-6 of 1, HXE:895)
  const [transformation] = readCase("transformation matrix in Java's syntaxes").getFurniture()[0].getModelTransformations();
  assert.deepEqual(Array.from(transformation.getMatrix(), (row) => Array.from(row)),
    [[JAVA_MIDPOINT_ABOVE, 0, 0, 2], [0, 1, 0, 0], [0, 0, 1, 2.5]]);
});

test('a piece\'s modelRotation is read with Float.parseFloat, its NumberFormatException a SAXException (HXH:1214-1227, defect 256)', () => {
  // java-output.txt, "piece modelRotation in Java's syntaxes": @ piece Box modelRotation [[1.0000001, 0.0, 0.0], [0.0, 1.0, 0.0],
  // [0.0, 0.0, 1.0]] for "1.0000000596046447753906250001 0 0 0 1f 0 0 0 0x1p0"
  const rotation = readCase("piece modelRotation in Java's syntaxes").getFurniture()[0].getModelRotation();
  assert.deepEqual(Array.from(rotation, (row) => Array.from(row)), [[JAVA_MIDPOINT_ABOVE, 0, 0], [0, 1, 0], [0, 0, 1]]);
  // "piece modelRotation with a tenth value": split(" ", 9) leaves "1 5" in the ninth value, which Float.parseFloat refuses
  assert.throws(() => readCase('piece modelRotation with a tenth value'), (ex) => ex instanceof javaPage.SAXException
    && ex.message === 'Invalid value for attribute modelRotation' && ex.exception.message === 'For input string: "1 5"');
});

test('a polyline\'s dash pattern is read with Float.parseFloat (HXH:1629-1641, defect 257)', () => {
  // dashPattern="1.0000000596046447753906250001 0x1p1 2.5f", written back by OpenJDK 21 as '1 2.0 2.5'
  const polyline = readCase("polyline dash pattern in Java's syntaxes").getPolylines()[0];
  assert.deepEqual(Array.from(polyline.getDashPattern()), [JAVA_MIDPOINT_ABOVE, 2, 2.5]);
  assert.throws(() => readCase('polyline dash pattern not a number'), (ex) => ex instanceof javaPage.SAXException
    && ex.message === 'Invalid value for dash pattern' && ex.exception.message === 'For input string: "a"');
});

test('a home written by desktop Sweet Home 3D reads Java\'s floats and writes back the same texts (Review Focus 1 of the io wave)', () => {
  // The case "desktop home" of cases.txt is a Home.xml as desktop Sweet Home 3D 7.5 writes it (single quotes, Float.toString texts:
  // 3.1415927, 0.6666667, 1.0E-5, 1.0E7, -0.0, NaN for a name offset, which Java's setNameXOffset stores), and OpenJDK 21 writes it back
  // unchanged (java-output.txt, "desktop home", the times aside, which its probe prints only when the text gives them in double quotes).
  // The page writes back the same text, and the model holds Java's float of each value (Float.parseFloat, defects 253 and 254; the
  // angles brought into [0, 2π) as floats, defects 258-261 and 263-266)
  const text = CASES.get('desktop home');
  const home = readCase('desktop home');
  const out = new javaPage.StringWriter();
  new javaPage.HomeXMLExporter().writeElement(new javaPage.XMLWriter(out), home);
  assert.equal(out.toString(), text.trimEnd());
  const f = Math.fround;
  const [piece] = home.getFurniture();
  const [wall] = home.getWalls();
  const [room] = home.getRooms();
  const [label] = home.getLabels();
  const top = home.getTopCamera();
  const observer = home.getObserverCamera();
  assert.deepEqual([home.getEnvironment().getVideoSpeed(), home.getCompass().getNorthDirection(), home.getCompass().getLatitude()],
    [f(1.0E-5), f(3.1415927), f(0.8982628)]);
  assert.deepEqual([top.getYaw(), top.getPitch(), top.getFieldOfView(), observer.getYaw(), observer.getPitch(), observer.getFieldOfView()],
    [f(3.1415927), f(0.7853982), f(1.0995575), f(5.4977875), f(0.19634955), f(1.0995575)]);
  assert.deepEqual([wall.getXStart(), wall.getXEnd(), wall.getYEnd()], [f(1.0E-5), f(1.0E7), f(0.6666667)]);
  assert.ok(Object.is(wall.getYStart(), -0));
  assert.deepEqual([piece.getX(), piece.getY(), piece.getAngle(), piece.getWidth(), piece.getDepth(), piece.getHeight(),
    piece.getNameAngle()], [f(3.1415927), f(0.6666667), f(3.1415927), f(0.6666667), f(1.0E-5), f(1.0E7), f(4.7831855)]);
  assert.ok(Number.isNaN(piece.getNameXOffset()));
  assert.deepEqual([room.getNameAngle(), room.getAreaAngle(), Array.from(room.getPoints(), (point) => Array.from(point))],
    [f(1.2168146), f(4.7831855), [[0, 0], [f(3.1415927), 0], [f(3.1415927), f(0.6666667)]]]);
  assert.deepEqual([label.getX(), label.getY(), label.getAngle(), label.getPitch()],
    [f(0.6666667), f(1.0E-5), f(4.7831855), f(1.2168146)]);
});

test('setHomeAttributes stores the structure attribute as a content (the JS edition\'s @Replace of setHomeAttributes)', () => {
  // SweetHome3DJSweetAdapter.java:296-301 at bb90e71 appends to setHomeAttributes: if (attributes['structure']) home['structure'] =
  // this.parseContent(this.homeElementName, attributes, 'structure'); read by viewHome.js and HomeComponent3D.js (the home's 3D
  // structure). parseContent is the adapter's too (:284-294): an absolute URL as it is, a name inside the home's file
  const read = (attributes) => {
    const handler = new javaPage.HomeXMLHandler(new PatternPreferences(true));
    handler.homeUrl = 'test://home.sh3d';
    new javaPage.SAXParser(handler, handler, handler, handler, handler).parseString(`<home version="7400" ${attributes}/>`);
    return handler.getHome();
  };
  const absolute = read('structure="http://ainvest.test/structure.obj"').structure;
  assert.ok(absolute instanceof javaPage.URLContent);
  assert.equal(absolute.getURL(), 'http://ainvest.test/structure.obj');
  const inside = read('structure="0/structure.obj"').structure;
  assert.ok(inside instanceof javaPage.HomeURLContent);
  assert.equal(inside.getURL(), 'jar:test://home.sh3d!/0/structure.obj');
  // an empty value or none sets nothing
  assert.equal(read('structure=""').structure, undefined);
  assert.equal(read('').structure, undefined);
});

/** A handler whose resolveObject (HXH:892-894, "might be overridden") lets the test see the home it creates. */
function handlerWithHome(prepare) {
  const handler = new javaPage.HomeXMLHandler(new PatternPreferences(true));
  handler.homeUrl = 'test://home.sh3d';
  const resolveObject = handler.resolveObject;
  handler.resolveObject = function (elementObject, elementName, attributes) {
    if (elementObject instanceof javaPage.Home) {
      prepare(elementObject);
    }
    return resolveObject.call(this, elementObject, elementName, attributes);
  };
  return handler;
}

test('setHomeAttributes ignores an IllegalArgumentException of setFurnitureSortedPropertyName (HXH:944-951)', () => {
  // HXH:946-950: try { home.setFurnitureSortedPropertyName(name); } catch (IllegalArgumentException ex) { // Ignore malformed enum
  // constant }. Home.java:1511-1527 catches an unknown name itself, so only a listener of the home (a Home made by resolveObject)
  // can throw there: Home.java:1515 stores the name before firing, and the home is read
  const handler = handlerWithHome((home) => home.addPropertyChangeListener('FURNITURE_SORTED_PROPERTY', () => {
    throw new javaPage.IllegalArgumentException('listener');
  }));
  new javaPage.SAXParser(handler, handler, handler, handler, handler)
    .parseString('<home version="7400" furnitureSortedProperty="NAME" furnitureDescendingSorted="true"/>');
  assert.equal(handler.getHome().getFurnitureSortedPropertyName(), 'NAME');
  // HXH:952: the attributes after it are read
  assert.equal(handler.getHome().isFurnitureDescendingSorted(), true);
});

// ---- Only an IllegalArgumentException is ignored (defect 234) ------------------------------------------------------------------
// HXH:946-950, 989-994, 1009-1014, 1025-1030, 1141-1146, 1506-1513, 1605-1660 wrap a setter in try { ... } catch
// (IllegalArgumentException ex) { // Ignore ... }: Enum.valueOf's exception for an unknown name, and the setter's own (an aspect
// ratio without value, HomeEnvironment.java:556-558; an unknown pattern, PatternsCatalog.java:69). Any other exception the setter
// throws goes on: a listener of the object, which a handler whose resolveObject (HXH:892-894) makes the object, sees each change.
const LISTENED_SETTERS = [
  // [the object the listener goes on, its property, the text whose reading sets it, the lines of HomeXMLHandler.java]
  ['environment', 'DRAWING_MODE', '<environment drawingMode="OUTLINE"/>', '988-995'],
  ['environment', 'PHOTO_ASPECT_RATIO', '<environment photoAspectRatio="RATIO_16_9"/>', '1008-1015'],
  ['environment', 'VIDEO_ASPECT_RATIO', '<environment videoAspectRatio="RATIO_16_9"/>', '1024-1031'],
  ['home', 'FURNITURE_SORTED_PROPERTY', '', '944-951'],
  ['camera', 'LENS', '<camera attribute="storedCamera" lens="SPHERICAL" x="1" y="2" z="3" yaw="0" pitch="0" fieldOfView="1"/>',
    '1140-1147'],
  ['wall', 'PATTERN', '<wall id="w" xStart="0" yStart="0" xEnd="1" yEnd="0" thickness="1" pattern="hatchUp"/>', '1506-1513'],
  ...['CAP_STYLE capStyle="ROUND" 1605-1612', 'JOIN_STYLE joinStyle="BEVEL" 1613-1620', 'DASH_STYLE dashStyle="DOT" 1621-1628',
    'START_ARROW_STYLE startArrowStyle="DISC" 1646-1653', 'END_ARROW_STYLE endArrowStyle="DISC" 1654-1661'].map((setter) => {
    const [property, attribute, lines] = setter.split(' ');
    return ['polyline', property, `<polyline ${attribute}><point x="0" y="0"/><point x="1" y="0"/></polyline>`, lines];
  }),
];

/** Reads the text with a listener on the object of the given kind that throws the given exception when its property changes. */
function readWithThrowingListener(kind, property, body, exception) {
  const listener = (ev) => {
    if (ev.getPropertyName() === property) {
      throw exception;
    }
  };
  const handler = new javaPage.HomeXMLHandler(new PatternPreferences(true));
  handler.homeUrl = 'test://home.sh3d';
  handler.resolveObject = function (elementObject, elementName) {
    if (elementObject instanceof javaPage.Home && kind === 'home') {
      elementObject.addPropertyChangeListener(property, listener);
    } else if (elementObject instanceof javaPage.Home && kind === 'environment') {
      elementObject.getEnvironment().addPropertyChangeListener(property, listener);
    } else if (elementName === kind) {
      elementObject.addPropertyChangeListener(property, listener);
    }
    return elementObject;
  };
  new javaPage.SAXParser(handler, handler, handler, handler, handler)
    .parseString(`<home version="7400"${kind === 'home' ? ' furnitureSortedProperty="NAME"' : ''}>${body}</home>`);
  return handler.getHome();
}

for (const [kind, property, body, lines] of LISTENED_SETTERS) {
  test(`HomeXMLHandler lets any exception but an IllegalArgumentException of a ${kind}'s ${property} listener go (HXH:${lines})`, () => {
    // an IllegalArgumentException is ignored, and the home read
    assert.ok(readWithThrowingListener(kind, property, body, new javaPage.IllegalArgumentException('ignored')) instanceof javaPage.Home);
    // another goes on, out of the parse
    const exception = new javaPage.IllegalStateException('listener');
    assert.throws(() => readWithThrowingListener(kind, property, body, exception), (ex) => ex === exception);
  });
}

test('a wall pattern read with preferences without a patterns catalog throws Java\'s NullPointerException, its message too (HXH:1509)', () => {
  // HXH:1509: this.preferences.getPatternsCatalog().getPattern(pattern) on a null catalog (UserPreferences.js leaves it null until one
  // is set); the fixture compare above reads every NullPointerException's message as the runtime's, so this test checks the one the
  // handler writes against Java's, printed by OpenJDK 21 in java-output.txt ("wall pattern without catalog")
  const handler = new javaPage.HomeXMLHandler(new PatternPreferences(false));
  handler.homeUrl = 'test://home.sh3d';
  const text = CASES.get('wall pattern without catalog|nopatterns');
  assert.throws(() => new javaPage.SAXParser(handler, handler, handler, handler, handler).parseString(text),
    (ex) => describe(ex) === JAVA_OUTPUT.get('wall pattern without catalog').split(/^---\n/m)[0].trimEnd());
});

test('a <property> without a name gives a property named null, apart from one named "null" (HXH:818-823, next-wave item 3)', () => {
  // HXH:822: this.properties.peek().put(attributesMap.get("name"), attributesMap.get("value")): a HashMap keeps a null key apart
  // from "null"; HXH:926-930 and 1839-1841 set each entry on the home and on the wall (Home.setProperty, HomeObject.setProperty
  // with a null name). Printed by OpenJDK 21 (java-output.txt, "property without name")
  const handler = new javaPage.HomeXMLHandler(new PatternPreferences(true));
  handler.homeUrl = 'test://home.sh3d';
  new javaPage.SAXParser(handler, handler, handler, handler, handler).parseString(`<home version="7400"><property value="home"/>
    <property name="null" value="string null"/><wall id="w" xStart="0" yStart="0" xEnd="1" yEnd="0" thickness="1">
    <property value="v"/></wall></home>`);
  const home = handler.getHome();
  assert.equal(home.getProperty(null), 'home');
  assert.equal(home.getProperty('null'), 'string null');
  assert.equal(home.getWalls()[0].getProperty(null), 'v');
  assert.equal(home.getWalls()[0].getProperty('null'), null);
});

// ---- Only a NumberFormatException becomes a SAXException (defects 247-249) -----------------------------------------------------
// HXH:1148-1155 (a camera's time), 740-760 (a transformation: its matrix, the Transformation and resolveObject) and 1631-1640 (a
// dash pattern: its values and polyline.setDashPattern) wrap their block in try { ... } catch (NumberFormatException ex) { throw new
// SAXException("...", ex); }: any other exception of the block goes on. A resolveObject override (HXH:892-894) reaches each block,
// throwing itself or through a listener of the object it returns. Printed by OpenJDK 21 (HandlerProbe's sibling CatchProbe, the
// fix round 1 of the io wave's Task 4): with a NumberFormatException("listener"), SAXException("Invalid value for long attribute
// time"), ("Invalid value for attribute matrix") and ("Invalid value for dash pattern"), each caused by it; with an
// IllegalStateException("listener"), that exception itself.
const NUMBER_FORMAT_SITES = [
  // [the block, its text, the SAXException's message, the lines of HomeXMLHandler.java, the defect]
  ['time', '<camera attribute="storedCamera" x="1" y="2" z="3" yaw="0" pitch="0" fieldOfView="1" time="5"/>',
    'Invalid value for long attribute time', '1148-1155', 247],
  ['matrix', '<pieceOfFurniture name="P" x="1" y="2" width="3" depth="4" height="5"><transformation name="t" '
    + 'matrix="1 0 0 0 0 1 0 0 0 0 1 0"/></pieceOfFurniture>', 'Invalid value for attribute matrix', '740-760', 248],
  ['dash', '<polyline dashStyle="CUSTOMIZED" dashPattern="1 2"><point x="0" y="0"/><point x="1" y="0"/></polyline>',
    'Invalid value for dash pattern', '1629-1641', 249],
];

/** Reads the text with a resolveObject override that throws the exception in the given block (itself, or by a listener). */
function readThrowingIn(site, body, exception) {
  const handler = new javaPage.HomeXMLHandler(new PatternPreferences(true));
  handler.homeUrl = 'test://home.sh3d';
  const listener = () => {
    throw exception;
  };
  handler.resolveObject = function (elementObject) {
    if (site === 'matrix' && elementObject instanceof javaPage.Transformation) {
      throw exception;
    } else if (site === 'time' && elementObject instanceof javaPage.Camera) {
      elementObject.addPropertyChangeListener('TIME', listener);
    } else if (site === 'dash' && elementObject instanceof javaPage.Polyline) {
      elementObject.addPropertyChangeListener('DASH_PATTERN', listener);
    }
    return elementObject;
  };
  new javaPage.SAXParser(handler, handler, handler, handler, handler).parseString(`<home version="7400">${body}</home>`);
}

for (const [site, body, message, lines, defect] of NUMBER_FORMAT_SITES) {
  test(`HomeXMLHandler wraps only a NumberFormatException of the ${site} block in a SAXException (HXH:${lines}, defect ${defect})`, () => {
    const numberFormat = new javaPage.NumberFormatException('listener');
    assert.throws(() => readThrowingIn(site, body, numberFormat),
      (ex) => ex instanceof javaPage.SAXException && ex.message === message && ex.exception === numberFormat);
    const other = new javaPage.IllegalStateException('listener');
    assert.throws(() => readThrowingIn(site, body, other), (ex) => ex === other);
  });
}

// A NumberFormatException is an IllegalArgumentException in Java (java.lang.NumberFormatException extends it), so the catch
// (IllegalArgumentException ex) blocks of defect 234 ignore it too (defect 250). Printed by OpenJDK 21 (CatchProbe, fix round 1):
// a listener of the environment's drawing mode, a camera's lens, a wall's pattern, the home's sorted property or a polyline's cap
// style throwing NumberFormatException("listener"): the home is read.
for (const [kind, property, body, lines] of LISTENED_SETTERS) {
  test(`HomeXMLHandler ignores a NumberFormatException of a ${kind}'s ${property} listener, an IllegalArgumentException (HXH:${lines}, defect 250)`, () => {
    const home = readWithThrowingListener(kind, property, body, new javaPage.NumberFormatException('listener'));
    assert.ok(home instanceof javaPage.Home);
  });
}

test('HomeXMLHandler.endElement with no element open throws Java\'s EmptyStackException (HXH:595, defect 289)', () => {
  // HXH:595: this.elements.pop() of an empty java.util.Stack. Printed by OpenJDK 21 (EndProbe: new HomeXMLHandler(preferences)
  // .endElement("", "", "home"), on a new handler and after startDocument()): "java.util.EmptyStackException: null" both times.
  for (const started of [false, true]) {
    const handler = new javaPage.HomeXMLHandler(new PatternPreferences(true));
    if (started) {
      handler.startDocument();
    }
    assert.throws(() => handler.endElement('', '', 'home'), (ex) => ex instanceof javaPage.EmptyStackException
      && javaClassOf(ex) === 'java.util.EmptyStackException');
  }
});

test('the ClassCastException of a camera that is not an ObserverCamera names the constructor of a class without a Java name (HXH:642, carried item f)', () => {
  // HXH:642 casts the camera of attribute observerCamera to ObserverCamera; Java's message names the camera's class
  // (getClass().getName(), printed by OpenJDK 21 for a Camera in java-output.txt, case "camera as observer camera"). A
  // resolveObject override may give an object of a class the core does not name: the message then names its constructor, as getId's
  // does (a runtime limit, ruling T3-3 of the io wave), where it read "class undefined".
  function BareCamera() {}
  BareCamera.prototype = Object.create(javaPage.Camera.prototype);
  BareCamera.prototype.constructor = BareCamera;
  class BareCameraHandler extends javaPage.HomeXMLHandler {
    resolveObject(elementObject, elementName, attributes) {
      return elementObject instanceof javaPage.Camera && elementName === 'camera'
        ? Object.assign(new BareCamera(), elementObject) : elementObject;
    }
  }
  const handler = new BareCameraHandler(new PatternPreferences(true));
  handler.homeUrl = 'test://home.sh3d';
  const xml = '<home version="7400"><camera attribute="observerCamera" x="1.5" y="2.5" z="3.5" yaw="0.5" pitch="0.25" fieldOfView="1.25"/></home>';
  assert.throws(() => new javaPage.SAXParser(handler, handler, handler, handler, handler).parseString(xml),
    (ex) => javaClassOf(ex) === 'java.lang.ClassCastException' && ex.message === 'class BareCamera cannot be cast to class '
      + 'com.eteks.sweethome3d.model.ObserverCamera (BareCamera and com.eteks.sweethome3d.model.ObserverCamera are in unnamed module of '
      + 'loader \'app\')');
});
