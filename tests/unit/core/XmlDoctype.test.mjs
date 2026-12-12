// Defect 565 (docs/FORK.md): jsXmlSaxParser fetched the external entities of a DOCTYPE with a synchronous XMLHttpRequest
// (SAXParser.prototype.resolveEntity -> loadFile) and expanded nested entities without limit. HomeRecorder.parseHomeXMLEntry
// and DAELoader.parseEntryScene now refuse a text holding "<!DOCTYPE" before any parsing (ruling L1-D, plan
// docs/superpowers/plans/2026-12-12-libraries-wave-plan-1.md). The reference is the rule itself: our exporter writes no
// DOCTYPE and Java's at bb90e71 neither (HomeXMLExporter.java), so no home or model of ours declares one.
// Since L1-T3 the refusal is XmlReader's (ruling L1-D), no longer a pre-check of the two call sites: its message carries the
// position ("Line L, column C: ..."), and a lower-case "<!doctype" is refused as a markup declaration that is not a DOCTYPE.
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadCore } from '../support/core.mjs';

const page = loadCore({
  application: ['scene3d.js', 'CoreTools.js', 'ModelLoader.js', 'DAELoader.js'],
  stubs: ['XMLHttpRequest'],
});

const EXTERNAL = "<?xml version='1.0'?><!DOCTYPE home [<!ENTITY x SYSTEM \"/probe\">]><home>&x;</home>";
const NESTED = '<?xml version="1.0"?><!doctype home [<!ENTITY a "x"><!ENTITY b "&a;&a;"><!ENTITY c "&b;&b;">'
  + '<!ENTITY d "&c;&c;"><!ENTITY e "&d;&d;">]><home>&e;</home>';

/** Runs parseHomeXMLEntry on `text` and returns what the observer was told. */
function parseHome(text) {
  const recorder = Object.create(page.HomeRecorder.prototype);
  recorder.getHomeXMLHandler = () => new page.DefaultHandler();
  const calls = { loaded: 0, errors: [] };
  const observer = { homeLoaded: () => { calls.loaded++; }, homeError: (ex) => { calls.errors.push(ex); } };
  recorder.parseHomeXMLEntry({ name: 'Home.xml', asText: () => text }, null, 'zip://home', observer);
  return calls;
}

test('a home whose Home.xml declares an external entity is refused, and no request is sent', () => {
  const calls = parseHome(EXTERNAL);
  assert.equal(calls.loaded, 0);
  assert.equal(calls.errors.length, 1);
  assert.match(calls.errors[0].message, /^Line 1, column \d+: A DOCTYPE is not allowed$/);
  assert.deepEqual([...page.XMLHttpRequest.requests], []);
});

test('a home with nested entities is refused before expansion', () => {
  const calls = parseHome(NESTED);
  assert.equal(calls.loaded, 0);
  assert.equal(calls.errors.length, 1);
  assert.match(calls.errors[0].message, /^Line 1, column \d+: Markup declarations are not allowed$/);
  assert.deepEqual([...page.XMLHttpRequest.requests], []);
});

test('a model whose DAE declares a DOCTYPE gives an empty scene and sends no request', () => {
  const loader = Object.create(page.DAELoader.prototype);
  const scene = loader.parseEntryScene(EXTERNAL, 'model.dae', null, null, null, () => {});
  assert.equal(scene.getChildren().length, 0);
  assert.deepEqual([...page.XMLHttpRequest.requests], []);
});
