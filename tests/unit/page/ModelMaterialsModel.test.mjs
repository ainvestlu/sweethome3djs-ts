// ModelMaterialsModel (sh3djs/src/ui/ModelMaterialsModel.ts: what the furniture materials dialog decides with no DOM; the page-code wave, plan 6, Task 13, ruling P6-B), against the
// base's ModelMaterialsComponent.js (git show 78d70cf7:sh3djs/src/ModelMaterialsComponent.js, cited MMC:<line>). The values are worked out from those lines by hand; the blink colours are
// the int32 results of the base's `|` and `<<` (a colour with alpha 0xFF is negative), written here as `0xFF…… | 0`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { ModelMaterialsModel: Model, HomeMaterial, HomeTexture, CatalogTexture, URLContent } = page;

const material = (name, color = null, texture = null, shininess = null) => new HomeMaterial(name, color, texture, shininess);
const texture = (name) => new HomeTexture(new CatalogTexture(name, new URLContent(`file:/${name}.png`), 10, 10));
/** Copies the arrays and plain objects the page made into this realm, so that a strict deep comparison compares their values (a class instance stays as it is). */
const here = (value) => {
  if (Array.isArray(value)) return Array.from(value, here);
  if (value !== null && typeof value === 'object' && value.constructor.name === 'Object') return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, here(one)]));
  return value;
};
const eq = (actual, expected) => assert.deepEqual(here(actual), expected);
const describe = (made) => (made === null ? null : [made.getName(), made.getColor(), made.getTexture(), made.getShininess()]);
const slots = (list) => Array.from(list, describe);

test('the list shows the model\'s materials in the base\'s order and names', () => {
  const grey = texture('grey');
  const defaults = [material('flgrey', 0xFF808080), material('flltbrown', 0xFFA0522D), material('flwhite', 0x00FFFFFF), material('ltgrey', null, grey), material('sand_stone')];
  // nothing changed (MMC:316-327, :409-423): the model's names, in the model's order, and each icon the default material's colour or texture
  eq(Model.entries(null, defaults).map((entry) => entry.name), ['flgrey', 'flltbrown', 'flwhite', 'ltgrey', 'sand_stone']);
  eq(Model.entries(null, defaults).map((entry) => entry.icon.kind), ['color', 'color', 'empty', 'texture', 'empty']);
  assert.equal(Model.entries(null, defaults)[0].icon.color, 0xFF808080);
  assert.equal(Model.entries(null, defaults)[3].icon.texture, grey);
  // a changed material shows its own colour (MMC:371-378: the default's only when the material has neither a colour nor a texture)
  const changed = [null, material('flltbrown', 0xFFFF0000), null, material('ltgrey', 0xFF00FF00), null];
  const shown = Model.entries(changed, defaults);
  eq(shown.map((entry) => entry.icon.kind), ['color', 'color', 'empty', 'color', 'empty']);
  assert.equal(shown[1].icon.color, 0xFFFF0000);
  assert.equal(shown[3].icon.color, 0xFF00FF00);
  // a changed material with only a shininess shows the default look (MMC:373-378)
  assert.equal(Model.entries([material('flgrey', null, null, 0.5), null, null, null, null], defaults)[0].icon.color, 0xFF808080);
  // a visible colour is drawn, a colour with no alpha is not (MMC:393-395), and neither is a texture without an image (MMC:382)
  assert.equal(Model.iconOf(material('a', 0x01000000), material('a')).kind, 'color');
  assert.equal(Model.iconOf(material('a', 0x00FF0000), material('a')).kind, 'empty');
  assert.equal(Model.iconOf(material('a', 0), material('a', 0xFF111111)).kind, 'empty');
  assert.equal(Model.iconOf(material('a', null, new HomeTexture(new CatalogTexture('x', null, 1, 1))), material('a')).kind, 'empty');
  // a slot of another name, or with no name, or a missing slot is the default material's name with nothing changed (MMC:318-325)
  const other = [material('other', 0xFFFF0000), material(null, 0xFFFF0000), null, material('ltgrey'), material('sand_stone', null, null, 0.125)];
  eq(Model.entries(other, defaults).map((entry) => entry.name), ['flgrey', 'flltbrown', 'flwhite', 'ltgrey', 'sand_stone']);
  eq(Model.entries(other, defaults).map((entry) => entry.icon.kind), ['color', 'color', 'empty', 'texture', 'empty']);
  eq(describe(Model.materialAt(other, defaults, 0)), ['flgrey', null, null, null]);
  eq(describe(Model.materialAt(other, defaults, 4)), ['sand_stone', null, null, 0.125]);
  eq(describe(Model.materialAt(changed, defaults, 1)), ['flltbrown', 0xFFFF0000, null, null]);
  // a material of no name in the model is listed with its name null (the base wrote it with `textContent`, which shows nothing)
  eq(Model.entries(null, [material(null, 0xFF000000)]).map((entry) => entry.name), [null]);
  // an index that is not a material of the model throws, as the base's `defaultMaterials [index].getName()` did
  assert.throws(() => Model.materialAt(null, defaults, 5), { name: 'TypeError' });
  eq(Model.entries(null, []), []);
});

test('each material\'s radio state follows its modification', () => {
  const wood = texture('wood');
  const tile = texture('tile');
  const plainDefault = material('m', 0xFF123456, null, 0.25);
  // neither colour nor texture (MMC:545-565): "Unchanged"; the buttons show the default colour (the texture cleared first), and the slider the default shininess
  eq(Model.display(material('m'), plainDefault),
    { choice: 'DEFAULT', steps: [{ kind: 'texture', texture: null }, { kind: 'color', color: 0xFF123456 }], shininess: 32 });
  // the default texture wins over its colour, and clears the colour button first
  eq(Model.display(material('m'), material('m', 0xFF123456, tile)),
    { choice: 'DEFAULT', steps: [{ kind: 'color', color: null }, { kind: 'texture', texture: tile }], shininess: 0 });
  // a default with neither leaves the buttons as they were
  eq(Model.display(material('m'), material('m')), { choice: 'DEFAULT', steps: [], shininess: 0 });
  // a texture (MMC:566-569): "Texture", the colour button cleared, then the texture shown, whatever the colour
  eq(Model.display(material('m', 0xFF123456, wood, 0.5), plainDefault),
    { choice: 'TEXTURE', steps: [{ kind: 'color', color: null }, { kind: 'texture', texture: wood }], shininess: 64 });
  // a colour with no alpha (MMC:570-582): "Invisible", the buttons show the default's look as for "Unchanged"
  eq(Model.display(material('m', 0), plainDefault),
    { choice: 'INVISIBLE', steps: [{ kind: 'texture', texture: null }, { kind: 'color', color: 0xFF123456 }], shininess: 32 });
  assert.equal(Model.display(material('m', 0x00FFFFFF), material('m')).choice, 'INVISIBLE');
  eq(Model.display(material('m', 0), material('m', null, tile)).steps, [{ kind: 'color', color: null }, { kind: 'texture', texture: tile }]);
  // any other colour (MMC:583-587): "Color", the texture cleared, then the colour shown
  eq(Model.display(material('m', 0xFF336699, null, 1), plainDefault),
    { choice: 'COLOR', steps: [{ kind: 'texture', texture: null }, { kind: 'color', color: 0xFF336699 }], shininess: 128 });
  assert.equal(Model.display(material('m', 0x01000000), plainDefault).choice, 'COLOR');
  // the slider (MMC:589-595): the material's shininess times 128, else the default's, else 0; a shininess of 0 is a shininess
  assert.equal(Model.display(material('m', null, null, 0), material('m', null, null, 1)).shininess, 0);
  assert.equal(Model.display(material('m'), material('m', null, null, 1)).shininess, 128);
  assert.equal(Model.display(material('m'), material('m')).shininess, 0);
});

test('the materials a choice makes', () => {
  const tile = texture('tile');
  const wood = texture('wood');
  const current = material('m', 0xFF336699, wood, 0.5);
  // "Unchanged" (MMC:692-694) and "Invisible" (MMC:700-702) keep the name and the shininess
  eq(describe(Model.unchanged(current)), ['m', null, null, 0.5]);
  eq(describe(Model.invisible(current)), ['m', 0, null, 0.5]);
  // "Color" (MMC:708-714): the button's colour, unless it is the default's own and the default has no texture
  eq(describe(Model.colored(current, material('m', 0xFF111111), 0xFF222222)), ['m', 0xFF222222, null, 0.5]);
  eq(describe(Model.colored(current, material('m', 0xFF111111), 0xFF111111)), ['m', null, null, 0.5]);
  eq(describe(Model.colored(current, material('m', 0xFF111111, tile), 0xFF111111)), ['m', 0xFF111111, null, 0.5]);
  eq(describe(Model.colored(current, material('m'), null)), ['m', null, null, 0.5]);
  eq(describe(Model.colored(current, material('m', 0xFF111111), null)), ['m', null, null, 0.5]);
  // "Texture" (MMC:737-744): the chosen texture, unless it is the default's own (the same object)
  eq(describe(Model.textured(current, material('m', null, tile), wood)), ['m', null, wood, 0.5]);
  eq(describe(Model.textured(current, material('m', null, tile), tile)), ['m', null, null, 0.5]);
  eq(describe(Model.textured(current, material('m'), null)), ['m', null, null, 0.5]);
  eq(describe(Model.textured(current, material('m', null, tile), null)), ['m', null, null, 0.5]);
  // the slider (MMC:784-791): its text divided by 128, the colour and the texture kept
  eq(describe(Model.shiny(current, '64')), ['m', 0xFF336699, wood, 0.5]);
  assert.equal(Model.shiny(current, '0').getShininess(), 0);
  assert.equal(Model.shiny(current, '128').getShininess(), 1);
  assert.equal(Model.shiny(current, '16').getShininess(), 0.125);
  eq(Model.SHININESS_TICKS, [0, 16, 32, 48, 64, 80, 96, 112, 128]);
});

test('a material is put in its slot, and no change left makes no changed materials', () => {
  const defaults = [material('a'), material('b'), material('c')];
  // nothing changed so far: a changed material makes a list of the model's size, with nulls elsewhere (MMC:349-355)
  const first = Model.withMaterialAt(null, defaults, material('b', 0xFF112233), 1);
  eq(slots(first), [null, ['b', 0xFF112233, null, null], null]);
  // one that is in the right list stays in the same array (the base wrote into it)
  const second = Model.withMaterialAt(first, defaults, material('c', null, null, 0.5), 2);
  assert.equal(second, first);
  eq(slots(second), [null, ['b', 0xFF112233, null, null], ['c', null, null, 0.5]]);
  // a list whose size is not the model's is made again (MMC:350-353)
  const stale = [material('a', 0xFF000001)];
  const again = Model.withMaterialAt(stale, defaults, material('c', 0xFF000002), 2);
  assert.notEqual(again, stale);
  eq(slots(again), [null, null, ['c', 0xFF000002, null, null]]);
  // a material with no colour, texture or shininess empties its slot (MMC:333-348), and the last one makes nothing changed
  eq(slots(Model.withMaterialAt(second, defaults, material('c'), 2)), [null, ['b', 0xFF112233, null, null], null]);
  assert.equal(Model.withMaterialAt([null, material('b', 1), null], defaults, material('b'), 1), null);
  // with nothing changed, an unchanged material changes nothing
  assert.equal(Model.withMaterialAt(null, defaults, material('b'), 1), null);
  eq(Model.emptySlots(3), [null, null, null]);
  eq(Model.emptySlots(0), []);
});

test('only the changed materials the model has are kept, in the model\'s order', () => {
  const defaults = [material('a'), material('b'), material('c')];
  const given = [material('c', 0xFF000003), null, material('a', 0xFF000001), material('zzz', 0xFF000009)];
  // MMC:261-277: one slot per material of the model, the first changed one of that name; a name that is not in the model is dropped
  eq(slots(Model.keepKnown(defaults, given)), [['a', 0xFF000001, null, null], null, ['c', 0xFF000003, null, null]]);
  // the first of two with the same name
  eq(slots(Model.keepKnown(defaults, [material('b', 1), material('b', 2)])), [null, ['b', 1, null, null], null]);
  // none of them is in the model: nothing is changed
  assert.equal(Model.keepKnown(defaults, [material('zzz', 1), null]), null);
  assert.equal(Model.keepKnown(defaults, []), null);
  // a material of no name matches a model material of no name, as the base's `==` did
  eq(slots(Model.keepKnown([material(null)], [material(null, 5)])), [[null, 5, null, null]]);
  assert.equal(Model.keepKnown([material('a')], [material(null, 5)]), null);
  // the model's slots are the controller's array, which holds nulls
  const controllerArray = [null];
  assert.equal(Model.toMaterials(controllerArray), controllerArray);
  assert.equal(Model.toMaterials(null), null);
});

test('the model of a piece is an URL content', () => {
  const content = new URLContent('file:/a.obj');
  assert.equal(Model.contentOf(content), content);
  // the base asked it for its URL and threw a TypeError when it was missing or another kind of content (MMC:252)
  assert.throws(() => Model.contentOf(null), { name: 'TypeError' });
  assert.throws(() => Model.contentOf({}), { name: 'TypeError' });
});

test('the colour the selected material blinks with', () => {
  const none = material('m');
  // a texture: blue (MMC:167-168)
  assert.equal(Model.blinkColor(material('m', 0xFFFF0000, texture('t')), none), 0xFF2244FF);
  assert.equal(Model.BLINK_TEXTURE_COLOR, 0xFF2244FF);
  // a bright colour, a channel above 0x77, blinks darker: the channels halved (a half is cut by the shift: 255 / 2 = 127.5 -> 127) (MMC:180-182)
  assert.equal(Model.blinkColor(material('m', 0xFFFF0000), none), 0xFF7F0000 | 0);
  assert.equal(Model.blinkColor(material('m', 0xFF336699), none), 0xFF19334C | 0);
  assert.equal(Model.blinkColor(material('m', 0xFF787878), none), 0xFF3C3C3C | 0);
  // 0x77 is not bright: the mean 0x77 is above 0x0F, so it blinks brighter, the channels doubled and held at 0xFF (MMC:183-189)
  assert.equal(Model.blinkColor(material('m', 0xFF777777), none), 0xFFEEEEEE | 0);
  assert.equal(Model.blinkColor(material('m', 0xFF202020), none), 0xFF404040 | 0);
  assert.equal(Model.blinkColor(material('m', 0xFF704010), none), 0xFFE08020 | 0);
  assert.equal(Model.blinkColor(material('m', 0xFF107070), none), 0xFF20E0E0 | 0);
  // the mean 0x0F is not above 0x0F: nearly black stays blue; 0x10 on every channel is above
  assert.equal(Model.blinkColor(material('m', 0xFF0F0F0F), none), 0xFF2244FF);
  assert.equal(Model.blinkColor(material('m', 0xFF101010), none), 0xFF202020 | 0);
  assert.equal(Model.blinkColor(material('m', 0xFF100000), none), 0xFF2244FF);
  // the alpha is dropped (MMC:176)
  assert.equal(Model.blinkColor(material('m', 0x00FF0000), none), 0xFF7F0000 | 0);
  // no colour of its own: the default material's, else black, which is nearly black (MMC:169-175)
  assert.equal(Model.blinkColor(none, material('m', 0xFF00FF00)), 0xFF007F00 | 0);
  assert.equal(Model.blinkColor(none, none), 0xFF2244FF);
  // a material with a texture of the default's: its own texture only counts (the default's texture is not read)
  assert.equal(Model.blinkColor(none, material('m', null, texture('t'))), 0xFF2244FF);
});

test('the preview shows the selected materials in their blink colour', () => {
  const defaults = [material('a', 0xFFFF0000), material('b', 0xFF00FF00, null, 0.25), material('c')];
  // nothing changed: a list of nulls with the selected ones blinking; an empty slot stands for the default material, whose name and shininess it keeps (MMC:164-166, :191-192)
  eq(slots(Model.blinking(null, defaults, [1])), [null, ['b', 0xFF007F00 | 0, null, 0.25], null]);
  // a changed material blinks from its own colour, with its own shininess
  const changed = [null, material('b', 0xFF202020, null, 0.5), null];
  const shown = Model.blinking(changed, defaults, [0, 1]);
  eq(slots(shown), [['a', 0xFF7F0000 | 0, null, null], ['b', 0xFF404040 | 0, null, 0.5], null]);
  // the changed materials are copied, not changed
  assert.notEqual(shown, changed);
  eq(slots(changed), [null, ['b', 0xFF202020, null, 0.5], null]);
  // a changed material with a texture blinks blue and loses the texture
  eq(slots(Model.blinking([null, null, material('c', 0xFFFF0000, texture('t'))], defaults, [2]))[2], ['c', 0xFF2244FF, null, null]);
  // nothing selected: the materials as they are
  eq(slots(Model.blinking(changed, defaults, [])), slots(changed));
  eq(Model.blinking(null, defaults, []), [null, null, null]);
});

test('the blink alternates 100 ms on and one second off', () => {
  // MMC:146, :153-157, :194-195, :211: the first delay is 500 ms, a new selection restarts at 101 ms; any delay but 100 shows the colour for 100 ms, 100 shows the look for a second
  assert.equal(Model.BLINK_FIRST_DELAY, 500);
  assert.equal(Model.BLINK_RESTART_DELAY, 101);
  eq(Model.blinkStep(500), { delay: 100, shown: true });
  eq(Model.blinkStep(101), { delay: 100, shown: true });
  eq(Model.blinkStep(100), { delay: 1000, shown: false });
  eq(Model.blinkStep(1000), { delay: 100, shown: true });
});

test('what a click on the list, on the preview or on an item twice means', () => {
  // MMC:428, :634: the Command key on a Mac, the Control key elsewhere
  assert.equal(Model.isMultiSelection(true, true, false), true);
  assert.equal(Model.isMultiSelection(true, false, true), false);
  assert.equal(Model.isMultiSelection(false, false, true), true);
  assert.equal(Model.isMultiSelection(false, true, false), false);
  // MMC:429-444: with the key a selected item leaves the selection and any other joins it; without it the item alone is selected, even if it was
  assert.equal(Model.selectionChange(true, true), 'remove');
  assert.equal(Model.selectionChange(true, false), 'add');
  assert.equal(Model.selectionChange(false, true), 'replace');
  assert.equal(Model.selectionChange(false, false), 'replace');
  // MMC:630-633: every material of the picked name, in the model's order, and never one of no name
  const defaults = [material('a'), material('b'), material(null), material('a')];
  eq(Model.pickedIndices(defaults, 'a'), [0, 3]);
  eq(Model.pickedIndices(defaults, 'b'), [1]);
  eq(Model.pickedIndices(defaults, 'zzz'), []);
  eq(Model.pickedIndices(defaults, null), []);
  // MMC:450-455: the colour button when it shows a colour (0, a colour, counts), else the texture button when the controller holds a texture
  const wood = texture('wood');
  assert.equal(Model.doubleClickTarget(0xFF336699, wood), 'color');
  assert.equal(Model.doubleClickTarget(0, null), 'color');
  assert.equal(Model.doubleClickTarget(null, wood), 'texture');
  assert.equal(Model.doubleClickTarget(null, null), null);
});
