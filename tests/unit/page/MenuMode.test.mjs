// MenuMode (sh3djs/src/MenuMode.ts, written for this fork, no Java original): which menus the page shows, kept in the browser's local storage under
// sweethome3djs-ts.menus. The values are the ones the menu-bar design promises (docs/superpowers/specs/2026-12-23-menu-bar-design.md, "Goals": Modern is the
// default, Legacy the choice, the mode remembered in the browser; docs/superpowers/plans/2026-12-23-menu-bar.md, "Global Constraints": any other stored value
// reads as Modern), not read from the code's output. The same behaviour runs in Chromium in tests/e2e/ui-menubar.spec.ts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const KEY = 'sweethome3djs-ts.menus';
const newPage = () => loadCore({ stubs: ['localStorage'] });

test('with nothing stored the mode is modern', () => {
  const { MenuMode } = newPage();
  assert.equal(MenuMode.STORAGE_KEY, KEY);
  assert.equal(MenuMode.getMenuMode(), 'modern');
});

test('a mode set is read back, and kept under the key as its own name', () => {
  const page = newPage();
  page.MenuMode.setMenuMode('legacy');
  assert.equal(page.MenuMode.getMenuMode(), 'legacy');
  assert.equal(page.localStorage.getItem(KEY), 'legacy');
  page.MenuMode.setMenuMode('modern');
  assert.equal(page.MenuMode.getMenuMode(), 'modern');
  assert.equal(page.localStorage.getItem(KEY), 'modern');
});

test('any other stored value reads as modern', () => {
  const page = newPage();
  for (const bad of ['x', '', 'Legacy', 'LEGACY', ' legacy', 'null', '1']) {
    page.localStorage.setItem(KEY, bad);
    assert.equal(page.MenuMode.getMenuMode(), 'modern', JSON.stringify(bad));
  }
});

test('a listener is called once with the new mode at a change, not when the mode stays', () => {
  const page = newPage();
  const heard = [];
  page.MenuMode.onMenuModeChange((mode) => heard.push(mode));
  page.MenuMode.setMenuMode('modern');
  assert.deepEqual(heard, []);
  page.MenuMode.setMenuMode('legacy');
  assert.deepEqual(heard, ['legacy']);
  page.MenuMode.setMenuMode('legacy');
  assert.deepEqual(heard, ['legacy']);
  page.MenuMode.setMenuMode('modern');
  assert.deepEqual(heard, ['legacy', 'modern']);
});

test('the function onMenuModeChange returns stops that listener only, and twice does nothing more', () => {
  const page = newPage();
  const first = [];
  const second = [];
  const stopFirst = page.MenuMode.onMenuModeChange((mode) => first.push(mode));
  page.MenuMode.onMenuModeChange((mode) => second.push(mode));
  page.MenuMode.setMenuMode('legacy');
  stopFirst();
  stopFirst();
  page.MenuMode.setMenuMode('modern');
  assert.deepEqual(first, ['legacy']);
  assert.deepEqual(second, ['legacy', 'modern']);
});

test('a listener that stops itself while it is called does not skip the next one', () => {
  const page = newPage();
  const heard = [];
  const stop = page.MenuMode.onMenuModeChange(() => { stop(); heard.push('a'); });
  page.MenuMode.onMenuModeChange(() => heard.push('b'));
  page.MenuMode.setMenuMode('legacy');
  assert.deepEqual(heard, ['a', 'b']);
});

test('without storage, or with storage that throws, the mode is modern and a set changes nothing', () => {
  const page = loadCore({ prepare: (context) => {
    context.localStorage = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  } });
  const heard = [];
  page.MenuMode.onMenuModeChange((mode) => heard.push(mode));
  assert.equal(page.MenuMode.getMenuMode(), 'modern');
  page.MenuMode.setMenuMode('legacy');
  assert.equal(page.MenuMode.getMenuMode(), 'modern');
  assert.deepEqual(heard, []);
});
