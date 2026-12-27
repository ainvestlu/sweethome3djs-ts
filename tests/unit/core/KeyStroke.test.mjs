// Unit tests of the javax.swing.KeyStroke bridge of the page, KeyStrokes of sh3djs/src/bridges/KeyStrokes.ts (page-code wave, plan 3, Task 3): the text of a
// keyboard event, as the key strokes of Swing's resource files are written. Expected values: OpenJDK 21's KeyStroke.toString() of the same key, modifiers
// and press or release, for 95 key codes of the browsers and the 16 combinations of modifiers, by the program in the "#" lines of
// tests/unit/fixtures/keystroke/java-output.txt (each line: the DOM keyCode, the java.awt.event.KeyEvent code, the modifiers control, alt, meta and shift as
// 0 or 1, pressed or released, and Java's text). Java writes "ctrl" where the bridge writes "control" and puts the modifiers in the order shift, ctrl, meta,
// alt, where the bridge writes control, alt, meta, shift: the test compares the modifiers as a set and the rest word for word.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';

const { KeyStrokes } = loadCore();
const rows = readFileSync(new URL('../fixtures/keystroke/java-output.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => {
    const [dom, vk, bits, type, ...text] = line.split(' ');
    return { dom: Number(dom), vk: Number(vk), bits, type, text };
  });
const event = (row) => ({ keyCode: row.dom, ctrlKey: row.bits[0] === '1', altKey: row.bits[1] === '1', metaKey: row.bits[2] === '1', shiftKey: row.bits[3] === '1' });
/** The modifiers a Java text names, as the bridge's words, and what follows them: the press or release, then the key. */
const split = (words) => {
  const modifiers = [];
  while (['shift', 'ctrl', 'control', 'meta', 'alt'].includes(words[0])) {
    const word = words.shift();
    modifiers.push(word === 'ctrl' ? 'control' : word);
  }
  return { modifiers, rest: words };
};

test('the fixture holds 95 keys with 16 modifier combinations, pressed and released, and the codes where the browsers differ from java.awt.event.KeyEvent', () => {
  assert.equal(rows.length, 95 * 32);
  const differing = rows.filter((row) => row.dom !== row.vk).map((row) => `${row.dom}:${row.vk}`);
  assert.deepEqual([...new Set(differing)], ['13:10', '45:155', '46:127', '91:157', '92:157', '186:59', '187:61', '188:44', '190:46', '191:47', '219:91', '220:92', '221:93']);
});

test('KeyStrokes.getKeyStrokeForEvent writes the key and the modifiers of a keydown and a keyup as KeyStroke.getKeyStroke(String) of OpenJDK 21 reads it (modifiers in any order)', () => {
  for (const row of rows) {
    const text = KeyStrokes.getKeyStrokeForEvent(event(row), row.type === 'pressed' ? 'keydown' : 'keyup');
    const java = split(row.text.slice());
    const bridge = split(text.split(' '));
    assert.deepEqual([...bridge.modifiers].sort(), [...java.modifiers].sort(), `${row.dom} ${row.bits}: ${text}`);
    assert.deepEqual(bridge.rest, java.rest, `${row.dom} ${row.bits}: ${text}`);
    // not Java's: the bridge keeps upstream's order control, alt, meta, shift where Java's toString prints shift, ctrl, meta, alt (P3-T3-6; 16 keys of
    // the base's HomeComponent3D.js, written in another order, never matched: View3DKeys.ts writes them in this one, item 83)
    const order = ['control', 'alt', 'meta', 'shift'];
    assert.deepEqual(bridge.modifiers, order.filter((modifier) => bridge.modifiers.includes(modifier)));
  }
});

test('KeyStrokes.getKeyStrokeForEvent says "pressed" for a keypress and none for no event type, and gives the empty text for a key without a name', () => {
  const [a] = rows.filter((row) => row.dom === 65 && row.bits === '0000' && row.type === 'pressed');
  assert.equal(KeyStrokes.getKeyStrokeForEvent(event(a), 'keypress'), 'pressed A');
  assert.equal(KeyStrokes.getKeyStrokeForEvent(event(a)), 'A');
  assert.equal(KeyStrokes.getKeyStrokeForEvent({ ...event(a), ctrlKey: true, shiftKey: true }), 'control shift A');
  for (const keyCode of [0, 7, 21, 47, 94, 108, 124, 185, 192, 223, 500]) {
    assert.equal(KeyStrokes.getKeyStrokeForEvent({ keyCode, ctrlKey: true, altKey: false, metaKey: false, shiftKey: false }, 'keydown'), '', String(keyCode));
  }
});
