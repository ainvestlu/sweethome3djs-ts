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
