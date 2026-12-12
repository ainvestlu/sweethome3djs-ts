// The call sites of java.math.BigDecimal, our own TypeScript (sh3djs/src/core/lib/decimal/; libraries wave, plan 1, Task 6, phase C),
// which replaced big.js in the core: a price and a VAT percentage of a piece, a group's sums, the controller's currency rounding, the
// XML text of a price and its read. Every expected value is printed by OpenJDK 21 from the program in the "#" lines of
// tests/unit/fixtures/decimal/decimal-vat.txt, decimal-text.txt and java-parse/decimal-parse.txt. big.js kept no scale and read only
// what its own grammar accepted: each section names the defect that the switch fixed (docs/FORK.md, defects 578-583).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore, pageArray } from '../support/core.mjs';
import { playScenario } from '../support/hfc-scenarios.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
page.Locale.setDefault('en');
const { HomePieceOfFurniture, CatalogPieceOfFurniture, HomeFurnitureGroup, HomeXMLHandler, XmlReader, XMLWriter, StringWriter, URLContent,
  SAXException } = page;
const { BigDecimal } = page.java.math;

class TestPreferences extends page.UserPreferences {}

/** The data lines of a fixture, split at tabs. */
const lines = (path) => readFileSync(new URL(path, import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split('\t'));
const VAT = lines('../fixtures/decimal/decimal-vat.txt');
const TEXT = lines('../fixtures/decimal/decimal-text.txt');

const icon = new URLContent('test://icon.png');
const model = new URLContent('test://chair.obj');

/** A piece with the given price and VAT percentage texts (null: none), made from a catalogue piece as the editor does. */
function pieceWith(price, percentage) {
  return new HomePieceOfFurniture(new CatalogPieceOfFurniture('chair-1', 'Chair', 'A chair', 'info', 'CC-BY', pageArray(page, ['chair']),
    1234567890123, 4.5, icon, null, model, 45, 50, 90, 2, 0.5, true, null, null, 0, 4096, 'eTeks', true, true, true, true,
    price == null ? null : new BigDecimal(price), percentage == null ? null : new BigDecimal(percentage), 'EUR', null, null));
}

test('the VAT of a piece is the price times the percentage at the price\'s scale, half up, and the total adds them (HPF:1262-1274, defect 578)', () => {
  assert.equal(VAT.filter(([kind]) => kind === 'V').length, 210);
  for (const [kind, price, percentage, , , tax, , , total] of VAT) {
    if (kind === 'V') {
      const piece = pieceWith(price, percentage);
      assert.equal(piece.getValueAddedTax().toString(), tax, `${price} * ${percentage}`);
      assert.equal(piece.getPriceValueAddedTaxIncluded().toString(), total, `${price} + ${percentage}`);
    }
  }
});

test('the price of a group is its prices added one after the other, the larger scale kept (HFG:737-750, defect 578)', () => {
  const groups = VAT.filter(([kind]) => kind === 'G');
  assert.equal(groups.length, 7);
  for (const [, prices, , , sum] of groups) {
    const group = new HomeFurnitureGroup(pageArray(page, prices.split(' ').map((price) => pieceWith(price, null))), 'group');
    assert.equal(group.getPrice().toString(), sum, prices);
  }
});

test('a price of another scale is another price: 10.5 and 10.50 fire a change, 0.1 and 0.10 make a group\'s percentage null (HPF:1229, 1249, HFG:781, defect 579)', () => {
  const piece = pieceWith('10.5', '0.1');
  const events = [];
  piece.addPropertyChangeListener((event) => events.push([event.getPropertyName(), String(event.getOldValue()), String(event.getNewValue())]));
  piece.setPrice(new BigDecimal('10.50'));
  piece.setPrice(new BigDecimal('10.50'));
  piece.setValueAddedTaxPercentage(new BigDecimal('0.10'));
  assert.deepEqual(events, [['PRICE', '10.5', '10.50'], ['VALUE_ADDED_TAX_PERCENTAGE', '0.1', '0.10']]);
  const same = new HomeFurnitureGroup(pageArray(page, [pieceWith('5', '0.1'), pieceWith('5', '0.10')]), 'same');
  assert.equal(same.getValueAddedTaxPercentage(), null);
  const equal = new HomeFurnitureGroup(pageArray(page, [pieceWith('5', '0.10'), pieceWith('5', '0.10')]), 'equal');
  assert.equal(equal.getValueAddedTaxPercentage().toString(), '0.10');
});

test('the XML text of a price is BigDecimal.toString: its scale kept, an exponent for a negative scale (XW:178, decimal-text.txt, defect 580)', () => {
  assert.equal(TEXT.length, 67);
  for (const [text, , , string] of TEXT) {
    const out = new StringWriter();
    const writer = new XMLWriter(out);
    writer.writeStartElement('e');
    writer.writeBigDecimalAttribute('v', new BigDecimal(text));
    assert.ok(out.toString().endsWith(`<e v='${string}'`), `${text}: ${out}`);
  }
});

/** The piece an XML home holds, whose price and valueAddedTaxPercentage attributes are the given texts. */
function readPiece(price, percentage) {
  const handler = new HomeXMLHandler(new TestPreferences());
  handler.homeUrl = 'test://home.sh3d';
  XmlReader.parse(`<?xml version="1.0"?><home version="7400"><pieceOfFurniture name="P" x="1" y="2" width="3" depth="4" height="5" `
    + `model="test://m.obj" icon="test://i.png" price="${price}" valueAddedTaxPercentage="${percentage}" currency="EUR"/></home>`, handler);
  return handler.getHome().getFurniture()[0];
}

test('a price read from a home keeps the scale it was written with, and what BigDecimal(String) accepts (HXH:1891, defect 581)', () => {
  for (const [text, string] of [['+1', '1'], ['\u0661\u0662.\u0663', '12.3'], ['5.', '5'], ['12.5', '12.5'], ['1E+3', '1E+3']]) {
    const piece = readPiece(text, '0.21');
    assert.equal(piece.getPrice().toString(), string, text);
  }
  assert.throws(() => readPiece('12,5', '0.21'), (ex) => ex instanceof SAXException && ex.message === 'Invalid value for decimal attribute price');
});

/** The lines the controller scenario prints for the price a user typed in a currency, the price shown with its scale. */
function modifiedPrice(currency, typed) {
  const lines = playScenario(page, [`prefs cur=${currency} vat=true vatpct=0.2`, 'piece a plain 40 50 90 100 200 5 0.5', 'select a', 'new',
    `call c.setPrice b:${typed}`, 'call c.modifyFurniture', 'show a'], { exactDecimals: true });
  return /price=(\S+)/.exec(lines.find((line) => line.startsWith('Q a ')))[1];
}

test('the controller rounds the price to its currency\'s fraction digits and keeps that scale (HFC:1988, defect 582)', () => {
  // decimal-vat.txt, C rows: new BigDecimal(price).setScale(digits, RoundingMode.HALF_UP) of OpenJDK 21
  const rows = VAT.filter(([kind, price, digits]) => kind === 'C' && ['100', '12.50', '1234.5', '9.995'].includes(price) && ['0', '2', '3', '-1'].includes(digits));
  assert.equal(rows.length, 16);
  const currencies = { 0: 'JPY', 2: 'EUR', 3: 'KWD', '-1': 'XAU' };
  for (const [, price, digits, , , text] of rows) {
    assert.equal(modifiedPrice(currencies[digits], price), text, `${price} in ${currencies[digits]}`);
  }
});

test('a price or percentage whose scale is beyond 100 is refused as a malformed number, within 100 ms (L1-X5, defect 583)', () => {
  const started = performance.now();
  for (const text of ['1E+101', '1E-101', '1E+100000000', '1E-100000000', '0E+101']) {
    assert.throws(() => readPiece(text, '0.21'), (ex) => ex instanceof SAXException && ex.message === 'Invalid value for decimal attribute price', text);
    assert.throws(() => readPiece('10', text), (ex) => ex instanceof SAXException
      && ex.message === 'Invalid value for decimal attribute valueAddedTaxPercentage', text);
  }
  assert.ok(performance.now() - started < 100);
  // the edge stays: scales -100 and 100 open, and the price still adds up
  const piece = readPiece('1E+100', '1E-100');
  assert.equal(piece.getPrice().toString(), '1E+100');
  assert.equal(piece.getValueAddedTaxPercentage().toString(), '1E-100');
  assert.ok(piece.getPriceValueAddedTaxIncluded() instanceof BigDecimal);
});

test('a price or percentage of more than 100 significant digits is refused as a malformed number, a text of millions of digits at once (ruling F-B5, defect 583 amended)', () => {
  for (const text of ['1'.repeat(101), `0.${'1'.repeat(101)}`, `-${'9'.repeat(1000000)}.5`, `1.${'0'.repeat(1000000)}1E+5`]) {
    assert.throws(() => readPiece(text, '0.21'), (ex) => ex instanceof SAXException && ex.message === 'Invalid value for decimal attribute price', text.slice(0, 20));
    assert.throws(() => readPiece('10', text), (ex) => ex instanceof SAXException
      && ex.message === 'Invalid value for decimal attribute valueAddedTaxPercentage', text.slice(0, 20));
  }
  // the reviewer's case: 4 000 000 digits read in 2.2 s before (the document is parsed in the measure too; the bound is generous for a
  // run under the coverage tool)
  const started = performance.now();
  assert.throws(() => readPiece('1'.repeat(4000000), '0.21'), (ex) => ex instanceof SAXException && ex.message === 'Invalid value for decimal attribute price');
  assert.ok(performance.now() - started < 1000, `${performance.now() - started} ms`);
  // the edge stays: 100 digits open, however many zeros come before the first other digit or in the exponent, and the scale rule holds
  const piece = readPiece('1'.repeat(100), `${'0'.repeat(5000)}0.${'1'.repeat(99)}E+1`);
  assert.equal(piece.getPrice().toString(), '1'.repeat(100));
  assert.equal(piece.getValueAddedTaxPercentage().toString(), `1.${'1'.repeat(98)}`);
});

test('the percentage the VAT spinner shows is the BigDecimal times 100, then its double: 7 % shows 7, and one 0.5 step stores 0.075 (HomeFurniturePanel.java:333 at bb90e71, defect 591)', () => {
  // printed by OpenJDK 21 (`java V.java`: multiply(new BigDecimal("100")) then doubleValue()): 0.07 -> 7.00 -> 7.0, 0.075 -> 7.500 -> 7.5,
  // 0.21 -> 21.0, 0.1 -> 10.0, and new BigDecimal("7.5").divide(hundred) is 0.075 (HomeFurniturePanel:333 multiplies the BigDecimal by
  // `hundred` before the spinner model holds it, :344 divides). In doubles 0.07 * 100 is 7.000000000000001, and the step to
  // 7.500000000000001 stored 0.07500000000000001.
  const hundred = new BigDecimal('100');
  const spinner = (percentage) => new BigDecimal(percentage).multiply(hundred).doubleValue();
  assert.equal(spinner('0.07'), 7);
  assert.equal(spinner('0.075'), 7.5);
  assert.equal(spinner('0.21'), 21);
  assert.equal(spinner('0.1'), 10);
  assert.equal(new BigDecimal(String(spinner('0.07') + 0.5)).divide(hundred).toString(), '0.075');
  // the call sites of JSViewFactory.js (the dialog is not reachable without a DOM) multiply the BigDecimal, never the number
  const source = readFileSync(new URL('../../../sh3djs/src/JSViewFactory.js', import.meta.url), 'utf8');
  assert.equal(source.includes('getValueAddedTaxPercentage() * 100'), false);
  assert.equal(source.split('getValueAddedTaxPercentage().multiply(new java.math.BigDecimal("100")).doubleValue()').length, 3);
});
