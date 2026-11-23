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
import { loadCore } from '../../support/core.mjs';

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
