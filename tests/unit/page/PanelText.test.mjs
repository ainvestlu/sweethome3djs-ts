// PanelText (sh3djs/src/ui/PanelText.ts: the text and content helpers the furniture catalogue list and the furniture table share; the page-code wave, plan 6, Task 14): the text a
// missing value shows (what `textContent = null` shows, nothing) and the content a texture load takes, which the base passed to `loadTexture` unchecked (FCL:475, FTP:455).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { PanelText, URLContent } = page;

test('textOf: the text, or nothing for none', () => {
  assert.equal(PanelText.textOf(null), '');
  assert.equal(PanelText.textOf('Name'), 'Name');
  assert.equal(PanelText.textOf(''), '');
});

test('urlContentOf: an URL content of any kind, else a TypeError as loadTexture read its URL', () => {
  const url = new URLContent('http://x.test/i.png');
  assert.equal(PanelText.urlContentOf(url), url);
  assert.throws(() => PanelText.urlContentOf(null), { name: 'TypeError' });
  assert.throws(() => PanelText.urlContentOf({ getURL() { return 'x'; } }), { name: 'TypeError' });
});
