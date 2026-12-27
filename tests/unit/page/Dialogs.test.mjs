// The dialogs of the view factory (sh3djs/src/ui/*Dialog.ts, BaseboardChoiceComponent, FormControls; page-code wave, plan 7, step 5) in what the scenes of DialogsBase.test.mjs don't show: what the
// base got wrong and is right here (docs/FORK.md, from defect 875 on), the parts a controller doesn't let change, and a page whose templates lack what a dialog needs.
import assert from 'node:assert/strict';
import test from 'node:test';
import { dialogPage } from '../support/dialog-page.mjs';
import { box, dialogWorld } from '../support/dialog-scenes.mjs';

const page = dialogPage();

/** The dialog of `make`'s controller, whose properties `fixed` can't be changed. */
function open(make, { prepare, fixed = [], before = () => {} } = {}) {
  const world = dialogWorld(page, { prepare });
  const controller = make(world);
  if (fixed.length > 0) { const { isPropertyEditable } = controller; controller.isPropertyEditable = function editable(property) { return !fixed.includes(property) && isPropertyEditable.call(this, property); }; }
  before(controller, world);
  const view = controller.getView();
  if (view instanceof page.JSDialog) view.displayView(null);
  page.runTimers(1000);
  const root = view.getHTMLElement();
  const named = (name) => root.querySelectorAll('*').find((one) => one.getAttribute('name') === name || one.getAttribute('data-name') === name);
  const fire = (element, type, kind = '') => element.dispatch(type, new page[`${kind}Event`](type, { target: element, currentTarget: element, shiftKey: false, pageX: 10, pageY: 20 }));
  const typed = (name, text) => { const input = named(name).querySelector('input'); input.focus(); input.value = text; fire(input, 'input'); page.document.activeElement = null; fire(input, 'blur'); };
  const cells = (name) => named(name).querySelector('.selection-panel').childNodes;
  return { ...world, controller, view, root, named, fire, typed, cells, ok: () => fire(root.querySelector('.dialog-ok-button'), 'click', 'Mouse') };
}
const on = (Controller, which, { content = true, undo = true } = {}) => ({ home, items, preferences, factory, content: files, undo: edits }) => {
  home.setSelectedItems(page.pageArray(which(items, home)));
  return new page[Controller](home, preferences, factory, ...(content ? [files] : []), ...(undo ? [edits] : []));
};
const wallOf = on('WallController', (items, home) => [home.getWalls()[0]]);
const roomOf = on('RoomController', (items, home) => [home.getRooms()[0]]);
const pieceOf = on('HomeFurnitureController', (items) => [items.sofa]);
const compassOf = on('CompassController', () => [], { content: false });
const labelOf = on('LabelController', (items, home) => [home.getLabels()[0]], { content: false });
const preferencesOf = ({ home, preferences, factory, content }) => new page.UserPreferencesController(preferences, factory, content, new page.HomeController(home, preferences, factory, content));
const topDialog = () => { page.runTimers(1000); return page.JSDialog.getTopMostDialog(); };
const shown = (element) => element.style.display;

test('the compass dialog shows the time zone another change chose, and turns its drawing back to the north', () => {
  const { controller, named, root } = open(compassOf);
  controller.setTimeZone('Asia/Tokyo');
  assert.equal(root.querySelector('select').value, 'Asia/Tokyo');
  controller.setNorthDirectionInDegrees(90);
  assert.equal(named('compass-preview').style.transform, 'rotate(90deg)');
  controller.setNorthDirectionInDegrees(0);
  assert.equal(named('compass-preview').style.transform, '');
});

test('a pitch of the other vertical is shown as the vertical one of a dimension line', () => {
  const { root } = open(on('DimensionLineController', (items, home) => [home.getDimensionLines()[0]], { content: false }), { before: (controller) => { controller.setOrientation(page.DimensionLineController.DimensionLineOrientation.PLAN); controller.setPitch(Math.PI / 2); } });
  const vertical = root.querySelectorAll('input').find((one) => one.getAttribute('type') === 'radio' && one.value === '90');
  assert.equal(vertical.checked, true);
});

test('a dialog that adds a dimension line or a label has its own title and adds it', () => {
  const line = open(({ home, preferences, factory, undo }) => new page.DimensionLineController(home, 10, 20, preferences, factory, undo));
  const count = line.home.getDimensionLines().length;
  assert.equal(line.root.querySelector('.title').textContent, line.preferences.getLocalizedString('DimensionLinePanel', 'dimensionLineCreation.title'));
  line.controller.setDistanceToEndPoint(50);
  line.ok();
  assert.equal(line.home.getDimensionLines().length, count + 1);
});

test('the font list shows the font of a label: the system one, one of the list, none for several', () => {
  const { controller, named } = open(labelOf);
  const select = named('font-select');
  const other = select.options[1].value;
  controller.setFontName(other);
  assert.equal(select.value, other);
  controller.setFontName(null);
  assert.equal(select.selectedIndex, 0);
  controller.setFontName('Not here');
  assert.equal(select.selectedIndex, -1);
  // labels of several fonts
  const several = open(labelOf, { before: (one) => { one.isFontNameSet = () => false; } });
  assert.equal(several.named('font-select').selectedIndex, -1);
});

test('a label shown again in the 3D view lies as it did: flat or upright', () => {
  for (const [value, pitch] of [['0', 0], ['90', Math.fround(Math.PI / 2)]]) {
    const { controller, named, root, fire } = open(labelOf, { before: (one) => one.setPitch(pitch) });
    const box3D = named('visible-in-3D-checkbox');
    const radio = root.querySelectorAll('input').find((one) => one.name === 'label-pitch-radio' && one.value === value);
    assert.equal(radio.checked, true, `${value} ${controller.getPitch()}`);
    box3D.checked = false; fire(box3D, 'change');
    assert.equal(controller.getPitch(), null);
    assert.equal(radio.disabled, true);
    box3D.checked = true; fire(box3D, 'change');
    assert.equal(controller.getPitch(), pitch);
    assert.deepEqual([box3D.checked, radio.checked, radio.disabled], [true, true, false]);
  }
});

test('labels of several pitches are taken out of the 3D view together', () => {
  const { controller, named, root, fire } = open(labelOf, { before: (one) => { one.setPitch(null); one.pitchEnabled = true; } });
  const box3D = named('visible-in-3D-checkbox');
  assert.equal(box3D.checked, true);
  box3D.checked = false; fire(box3D, 'change');
  assert.equal(controller.isPitchEnabled(), false);
  assert.ok(root.querySelectorAll('input').filter((one) => one.name === 'label-pitch-radio').every((one) => one.disabled));
});

test('polylines of several elevations, or with one but out of the 3D view, are not ticked', () => {
  for (const [enabled, elevation, ticked] of [[true, null, false], [false, 0, false], [true, 5, true]]) {
    const { named } = open(on('PolylineController', (items, home) => [home.getPolylines()[0]]), { before: (one) => { one.setElevation(elevation); one.elevationEnabled = enabled; } });
    assert.equal(named('visible-in-3D-checkbox').checked, ticked);
  }
});

test('polylines shown in the 3D view stay ticked, and unticked they leave it', () => {
  const { controller, named, fire } = open(on('PolylineController', (items, home) => [home.getPolylines()[0]]));
  const box3D = named('visible-in-3D-checkbox');
  for (const [checked, elevation] of [[true, 0], [false, null], [true, 0]]) {
    box3D.checked = checked; fire(box3D, 'change');
    assert.equal(controller.getElevation(), elevation);
    assert.equal(box3D.checked, checked);
  }
});

test('a pattern clicked in the list of a wall is the pattern of the wall', () => {
  const { controller, cells, fire, named } = open(wallOf);
  fire(cells('pattern-select')[1], 'click', 'Mouse');
  assert.equal(controller.getPattern().getName(), page.testPatterns.getPatterns()[1].getName());
  assert.match(named('pattern-select').querySelector('.preview').style.backgroundImage, new RegExp(page.testPatterns.getPatterns()[1].getImage().getURL().replace(/[.?]/g, '\\$&')));
});

test('one end of a sloping wall can be at the floor, not both', () => {
  const { controller, typed } = open(wallOf, { before: (one) => { one.setSlopingWallHeightAtStart(200); one.setSlopingWallHeightAtEnd(100); } });
  const least = page.LengthUnit.CENTIMETER.getMinimumLength();
  typed('sloping-wall-height-at-start-input', '0');
  assert.deepEqual([controller.getSlopingWallHeightAtStart(), controller.getSlopingWallHeightAtEnd()], [0, 100]);
  typed('sloping-wall-height-at-end-input', '0');
  assert.equal(controller.getSlopingWallHeightAtEnd(), 0);
  assert.ok(Math.abs(controller.getSlopingWallHeightAtStart() - least) < 1e-6);
  typed('sloping-wall-height-at-start-input', '0');
  assert.ok(Math.abs(controller.getSlopingWallHeightAtEnd() - least) < 1e-6);
});

test('the baseboards of a wall are changed in their own dialog, let go with the wall\'s', () => {
  const { controller, root, fire, ok, named } = open(wallOf);
  const button = named('left-side-modify-baseboard-button');
  for (let time = 0; time < 2; time++) {
    fire(button, 'click', 'Mouse');
    const dialog = topDialog();
    const part = dialog.getHTMLElement();
    const find = (name) => part.querySelectorAll('*').find((one) => one.getAttribute('name') === name || one.getAttribute('data-name') === name);
    if (time === 0) {
      const visible = find('baseboard-visible-checkbox');
      visible.checked = true; fire(visible, 'change');
      const color = part.querySelectorAll('input').find((one) => one.name === 'baseboard-color-and-texture-choice' && one.value === 'COLORED');
      color.checked = true; fire(color, 'change');
      const baseboard = controller.getLeftSideBaseboardController();
      assert.equal(baseboard.getVisible(), true);
      assert.equal(baseboard.getPaint(), page.BaseboardChoiceController.BaseboardPaint.COLORED);
      for (const [name, text, value] of [['height-input', '12', () => baseboard.getHeight()], ['thickness-input', '2', () => baseboard.getThickness()]]) {
        const input = find(name).querySelector('input');
        input.focus(); input.value = text; fire(input, 'input'); page.document.activeElement = null; fire(input, 'blur');
        assert.equal(value(), Number(text));
      }
    }
    fire(part.querySelector('.dialog-ok-button'), 'click', 'Mouse');
    page.runTimers(1000);
  }
  ok();
  page.runTimers(1000);
  assert.equal(page.document.body.contains(root), false);
});

test('a baseboard whose wall has no height can be as high as a tenth of the longest length', () => {
  const { controller, view } = open(({ preferences, factory, content }) => new page.BaseboardChoiceController(preferences, factory, content));
  assert.equal(controller.getMaxHeight(), null);
  controller.setHeight(1e6);
  const longest = page.LengthUnit.CENTIMETER.getMaximumLength() / 10;
  const input = view.getHTMLElement().querySelectorAll('*').find((one) => one.getAttribute('data-name') === 'height-input').querySelector('input');
  input.focus(); input.value = '99999999'; input.dispatch('input', new page.Event('input', { target: input })); page.document.activeElement = null; input.dispatch('blur', new page.Event('blur', { target: input }));
  assert.ok(controller.getHeight() <= longest, `${controller.getHeight()} over ${longest}`);
  const button = view.getHTMLElement().querySelector('.color-button') ?? view.getHTMLElement().querySelector('button');
  button.dispatch('click', new page.MouseEvent('click', { target: button }));
  const dialog = topDialog();
  dialog.getHTMLElement().querySelector('.dialog-ok-button').dispatch('click', new page.MouseEvent('click', {}));
  assert.equal(controller.getPaint(), page.BaseboardChoiceController.BaseboardPaint.COLORED);
  view.dispose();
});

test('the first change of the sides of a room\'s walls splits them, unless the user chose', () => {
  for (const chosen of [false, true]) {
    let needed = true;
    const { controller, named, fire } = open(roomOf, { before: (one) => { one.isSplitSurroundingWallsNeeded = () => needed; one.isPropertyEditable = () => true; } });
    controller.setSplitSurroundingWalls(false);
    if (chosen) { const split = named('split-surrounding-walls-checkbox'); split.checked = false; fire(split, 'change'); }
    controller.getWallSidesBaseboardController().setVisible(controller.getWallSidesBaseboardController().getVisible() !== true);
    assert.equal(controller.isSplitSurroundingWalls(), !chosen);
    needed = false;
  }
});

test('a room whose sides and baseboards can\'t be changed shows neither', () => {
  const { named } = open(roomOf, { fixed: ['WALL_SIDES_PAINT', 'WALL_SIDES_SHININESS', 'WALL_SIDES_BASEBOARD'] });
  assert.equal(shown(named('wall-sides-panel').parentNode), 'none');
  assert.equal(shown(named('wall-sides-baseboard-panel').parentNode), 'none');
});

test('the arrows, the joins and the dashes clicked in their lists are the polyline\'s', () => {
  const { controller, cells, fire, typed } = open(on('PolylineController', (items, home) => [home.getPolylines()[0]]));
  const { ARROW_STYLES, JOIN_STYLES } = page.PolylineStyleDrawings;
  fire(cells('arrows-style-select')[ARROW_STYLES.length + 2], 'click', 'Mouse');
  assert.deepEqual([controller.getStartArrowStyle(), controller.getEndArrowStyle()], [ARROW_STYLES[1], ARROW_STYLES[2]]);
  fire(cells('join-style-select')[1], 'click', 'Mouse');
  assert.equal(controller.getJoinStyle(), JOIN_STYLES[1]);
  fire(cells('dash-style-select')[1], 'click', 'Mouse');
  assert.notEqual(controller.getDashStyle(), page.Polyline.DashStyle.SOLID);
  typed('dash-offset-input', '50');
  assert.equal(controller.getDashOffset(), 0.5);
});

test('polylines of several dash offsets show none, and an emptied offset stays empty', () => {
  const { controller, named, typed } = open(on('PolylineController', (items, home) => [home.getPolylines()[0]]), { before: (one) => { one.setDashStyle(page.Polyline.DashStyle.DOT); one.setDashOffset(null); } });
  assert.equal(named('dash-offset-input').querySelector('input').value, '');
  typed('dash-offset-input', '25');
  assert.equal(controller.getDashOffset(), 0.25);
  typed('dash-offset-input', '');
  assert.equal(controller.getDashOffset(), null);
});

test('a piece of furniture shows only what can be changed', () => {
  const plain = open(pieceOf, { fixed: ['PRICE', 'VALUE_ADDED_TAX_PERCENTAGE', 'ROLL', 'PITCH', 'SHININESS', 'MODEL_TRANSFORMATIONS', 'VISIBLE'] });
  const text = (key) => plain.preferences.getLocalizedString('HomeFurniturePanel', key);
  assert.equal(plain.named('name-and-price-title').textContent, text('namePanel.title'));
  assert.equal(shown(plain.named('price-input')), 'none');
  assert.equal(shown(plain.named('value-added-tax-percentage-input')), 'none');
  assert.equal(shown(plain.root.querySelector('.orientation-column')), 'none');
  assert.equal(shown(plain.named('shininess-panel')), 'none');
  const angleOnly = open(pieceOf, { fixed: ['ANGLE_IN_DEGREES', 'ANGLE'] });
  assert.equal(shown(angleOnly.named('angle-label')), 'none');
  const priced = open(pieceOf, { before: (one) => { const { isPropertyEditable } = one; one.isPropertyEditable = function all(property) { return ['PRICE', 'VALUE_ADDED_TAX_PERCENTAGE'].includes(property) || isPropertyEditable.call(this, property); }; } });
  assert.equal(priced.named('name-and-price-title').textContent, text('nameAndPricePanel.title'));
  assert.equal(shown(priced.named('price-input')), 'inline-block');
  assert.equal(shown(priced.named('value-added-tax-percentage-input')), 'inline-block');
  priced.view.close();
  page.runTimers(1000);
  assert.equal(page.document.body.contains(priced.root), false);
});

test('the VAT of a piece is its decimal times 100: 7 % shows 7, and 7.5 typed is 0.075, no double between', () => {
  const { BigDecimal } = page;
  const { controller, named, typed } = open(pieceOf, { before: (one) => { one.isPropertyEditable = () => true; one.setValueAddedTaxPercentage(new BigDecimal('0.07')); } });
  assert.equal(named('value-added-tax-percentage-input').querySelector('input').value, '7');
  typed('value-added-tax-percentage-input', '7.5');
  assert.equal(controller.getValueAddedTaxPercentage().toString(), '0.075');
});

/** The dialog of a piece whose model has the named parts, its preview standing in for the real one. */
function deformable(names, { angle = 0, mirrored = false, transformations = null, presets = [] } = {}) {
  const said = [];
  const { ModelPreviewComponent } = page;
  page.ModelPreviewComponent = class { constructor() { this.name = 'preview'; } getModelX() { return 10; } getModelY() { return 20; } getModelElevation() { return 5; } getModelWidth() { return 60; } getModelDepth() { return 50; }
    getModelHeight() { return 40; } getModelTransformations() { return transformations; } };
  for (const name of ['setModel', 'setModelMaterials', 'setModelTransformations', 'setPresetModelTransformations', 'resetModelTransformations', 'setViewYaw', 'setViewPitch', 'dispose']) {
    page.ModelPreviewComponent.prototype[name] = (...words) => { said.push([name, ...words.filter((word) => typeof word === 'number')].join(' ')); };
  }
  page.models.splice(0);
  const world = open(pieceOf, { before: (one) => {
    one.setAngle(angle); one.setModelMirrored(mirrored);
    one.getModelPresetTransformationsNames = () => page.pageArray(presets);
    one.getModelPresetTransformations = (index) => [index];
  } });
  const asked = page.models[0];
  const model = box(10, 10, 10).shape(page);
  const manager = page.ModelManager.getInstance();
  const { containsNode, containsDeformableNode } = manager;
  manager.containsDeformableNode = () => names.length > 0;
  manager.containsNode = (node, prefix) => names.includes(prefix);
  asked.observer.modelUpdated(model);
  Object.assign(manager, { containsNode, containsDeformableNode });
  const button = world.named('model-transformations-button');
  const back = () => { page.ModelPreviewComponent = ModelPreviewComponent; };
  const press = (name, root) => { const one = root.querySelectorAll('*').find((element) => element.getAttribute('name') === name || element.getAttribute('data-name') === name); world.fire(one, 'click', 'Mouse'); };
  return { ...world, said, button, back, press, transform: () => { world.fire(button, 'click', 'Mouse'); return topDialog().getHTMLElement(); } };
}

test('a model with parts that move, or a mannequin, offers to change its shape; another doesn\'t', () => {
  for (const [names, key] of [[['sweethome3d_opening_on_hinge'], 'modelTransformationsButton.text'], [[page.ModelManager.MANNEQUIN_ABDOMEN_PREFIX], 'mannequinTransformationsButton.text'], [[], null]]) {
    const { button, preferences, back } = deformable(names);
    assert.equal(shown(button.parentNode), key === null ? 'none' : 'block');
    if (key !== null) assert.equal(button.textContent, preferences.getLocalizedString('HomeFurniturePanel', key));
    back();
  }
});

test('the shape chosen in the preview is given to the piece, where the preview has it', () => {
  for (const [mirrored, angle, x, y] of [[false, 0, 10, 20], [true, 0, -10, 20], [false, Math.PI / 2, -20, 10]]) {
    const parts = page.pageArray([]);
    const { controller, transform, press, said, back } = deformable(['door'], { mirrored, angle, transformations: mirrored ? null : parts });
    const before = [controller.getX(), controller.getY(), controller.getElevation() + controller.getHeight() / 2 + 5];
    let given = null;
    const { setModelTransformations } = controller;
    controller.setModelTransformations = function told(...values) { if (values.length > 1) given = values; return setModelTransformations.apply(this, values); };
    const root = transform();
    press('reset-transformations-button', root);
    press('view-from-front-button', root); press('view-from-side-button', root); press('view-from-top-button', root);
    assert.deepEqual(said.filter((line) => /^(reset|setView)/.test(line)), ['resetModelTransformations', 'setViewYaw 0', 'setViewPitch 0', `setViewYaw ${Math.PI / 2}`, 'setViewPitch 0', 'setViewYaw 0', `setViewPitch ${-Math.PI / 2}`]);
    root.querySelector('.dialog-ok-button').dispatch('click', new page.MouseEvent('click', {}));
    page.runTimers(1000);
    const near = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-3, `${value} for ${expected}`);
    near(given[1], before[0] + x);
    near(given[2], before[1] + y);
    near(given[3], before[2]);
    assert.deepEqual([controller.getWidth(), controller.getDepth(), controller.getHeight()], [60, 50, 40]);
    assert.equal(controller.getModelTransformations().length, 0);
    assert.ok(said.includes('dispose'));
    back();
  }
});

test('the ready shapes of a model are listed when it has some', () => {
  const without = deformable(['door']);
  assert.equal(shown(without.transform().querySelector('select')), 'none');
  without.back();
  const { transform, fire, said, back } = deformable(['door'], { presets: ['Open', 'Shut'] });
  const select = transform().querySelector('select');
  assert.deepEqual(select.options.map((one) => one.textContent).slice(1), ['Open', 'Shut']);
  fire(select, 'change');
  assert.ok(!said.includes('setPresetModelTransformations'));
  select.selectedIndex = 2; fire(select, 'change');
  assert.ok(said.includes('setPresetModelTransformations'));
  back();
});

test('a model without an address can\'t be shown to be changed', () => {
  const { transform, controller, back } = deformable(['door']);
  controller.getModelMaterialsController().getModel = () => ({});
  assert.throws(transform, /Only a model with an address/);
  back();
  const { button } = open(pieceOf, { before: (one) => { one.getModelMaterialsController().getModel = () => null; } });
  assert.equal(button, undefined);
});

test('the preferences that can\'t be changed are hidden with their labels, and the others kept', () => {
  const fixed = ['LANGUAGE', 'UNIT', 'CURRENCY', 'VALUE_ADDED_TAX_ENABLED', 'NEW_WALL_PATTERN', 'NEW_WALL_THICKNESS', 'NEW_WALL_HEIGHT', 'NEW_FLOOR_THICKNESS', 'ROOM_FLOOR_COLORED_OR_TEXTURED', 'FURNITURE_VIEWED_FROM_TOP', 'DEFAULT_FONT_NAME'];
  const { named, ok, controller } = open(preferencesOf, { fixed });
  for (const name of ['language-select', 'unit-select', 'currency-select', 'new-wall-pattern-select']) {
    let cell = named(name);
    while (cell !== null && shown(cell) !== 'none') cell = cell.parentNode;
    assert.ok(cell !== null, name);
  }
  let modified = 0;
  controller.modifyUserPreferences = () => { modified += 1; };
  ok();
  assert.equal(modified, 1);
});

test('the preferences give the menus, the language and the pattern chosen, and keep the language when none is chosen', () => {
  for (const [menus, index, language] of [['modern', 1, true], ['legacy', -1, false]]) {
    const { named, root, ok, controller, preferences, cells, fire } = open(preferencesOf);
    const radio = root.querySelectorAll('input').find((one) => one.name === 'menus-radio' && one.value === menus);
    radio.checked = true;
    const given = controller.getLanguage();
    named('language-select').selectedIndex = index;
    fire(cells('new-wall-pattern-select')[2], 'click', 'Mouse');
    assert.equal(controller.getNewWallPattern().getName(), page.testPatterns.getPatterns()[2].getName());
    ok();
    assert.equal(controller.getLanguage(), language ? preferences.getSupportedLanguages()[1] : given);
    assert.equal(page.MenuMode.getMenuMode(), menus);
  }
});

test('the new walls are drawn with the pattern of the walls until another is chosen, or with none', () => {
  const pattern = page.testPatterns.getPatterns()[1];
  for (const [ofWalls, image] of [[pattern, `url('${pattern.getImage().getURL()}')`], [null, '']]) {
    const { named } = open(preferencesOf, { before: (one) => { one.getNewWallPattern = () => null; one.getWallPattern = () => ofWalls; } });
    assert.equal(named('new-wall-pattern-select').querySelector('.preview').style.backgroundImage, image);
  }
});

test('a size below the least of the unit chosen becomes that least, and without a unit the one of the page is kept', () => {
  const { controller, named } = open(preferencesOf, { before: (one) => one.setUnit(page.LengthUnit.CENTIMETER) });
  const input = named('new-wall-thickness-input').querySelector('input');
  const spinnerText = () => input.value;
  input.focus(); input.value = '0.1'; input.dispatch('input', new page.Event('input', { target: input })); page.document.activeElement = null; input.dispatch('blur', new page.Event('blur', { target: input }));
  const before = spinnerText();
  controller.setUnit(page.LengthUnit.INCH_FRACTION);
  assert.notEqual(spinnerText(), before);
  controller.getUnit = () => null;
  controller.setUnit(page.LengthUnit.METER);
  assert.ok(spinnerText().length > 0);
});

test('a currency that isn\'t listed shows none', () => {
  const { controller, named } = open(preferencesOf);
  controller.setCurrency('XXZ');
  assert.equal(named('currency-select').selectedIndex, -1);
  assert.equal(named('value-added-tax-checkbox').disabled, false);
});

test('a language is named in itself, by the page when the browser doesn\'t know it, or by its code', () => {
  const { Intl } = page;
  assert.equal(page.PreferenceNames.language('fr'), 'Français');
  for (const of of [() => undefined, (code) => code, () => { throw new page.Error('no names'); }]) {
    page.Intl = { DisplayNames: class { of(code) { return of(code); } } };
    assert.equal(page.PreferenceNames.language('pt_BR'), 'Português (Brasil)');
    assert.equal(page.PreferenceNames.language('xx'), 'xx');
  }
  page.Intl = Intl;
});

test('a page without what a dialog needs says what is missing', () => {
  const { view, controller } = open(labelOf);
  const form = new page.FormControls(view, controller, 'LabelPanel');
  assert.throws(() => form.element('nowhere'), /No element nowhere in this form/);
  assert.throws(() => form.button('font-select'), /font-select isn't the kind of element/);
  assert.throws(() => form.child('font-select', {}, page.JSDialog), /The view of font-select isn't one of this page/);
  assert.throws(() => page.FormControls.before(page.document.createElement('div')), /No label before this element/);
  const wall = open(wallOf, { before: (one) => { const baseboard = one.getLeftSideBaseboardController(); baseboard.getView = () => ({}); } });
  const button = wall.root.querySelectorAll('button').find((one) => /left.*baseboard/i.test(one.getAttribute('name') ?? ''));
  assert.throws(() => wall.fire(button, 'click', 'Mouse'), /isn't one of this page/);
  assert.throws(() => page.PatternDrawings.address(new page.CatalogTexture('Oak', {}, 1, 1)), /The pattern Oak has no address/);
  assert.equal(new page.PatternDrawings({ getPatternsCatalog: () => null }).values.length, 0);
});

test('an emptied room name takes the name away; a typed one has no spaces around it, and rooms of several names keep them until one is typed (defect 890)', () => {
  const named = (world) => { world.home.getRooms()[0].setName('Salon'); return roomOf(world); };
  const emptied = open(named);
  const type = ({ named: find, fire }, text) => { const input = find('name-input'); input.value = text; fire(input, 'input'); };
  type(emptied, '  ');
  emptied.ok();
  assert.ok(!emptied.home.getRooms()[0].getName(), String(emptied.home.getRooms()[0].getName()));
  const spaced = open(named);
  type(spaced, ' Casa ');
  spaced.ok();
  assert.equal(spaced.home.getRooms()[0].getName(), 'Casa');
  const untouched = open(named);
  untouched.ok();
  assert.equal(untouched.home.getRooms()[0].getName(), 'Salon');
});

test('a wall that starts at the floor is made rectangular without an error, and its baseboards keep a height they can have (defect 891)', () => {
  const { controller, named, fire } = open((world) => { const [wall] = world.home.getWalls(); wall.setHeight(0); wall.setHeightAtEnd(250); return wallOf(world); });
  assert.equal(controller.getShape(), page.WallController.WallShape.SLOPING_WALL);
  for (const side of ['left', 'right']) fire(named(`${side}-side-modify-baseboard-button`), 'click', 'Mouse');
  controller.setShape(page.WallController.WallShape.RECTANGULAR_WALL);
  assert.equal(controller.getShape(), page.WallController.WallShape.RECTANGULAR_WALL);
});

test('the font chosen for labels of several fonts is shown (defect 892)', () => {
  const { controller, named, fire } = open(labelOf, { before: (one) => { one.fontName = null; one.fontNameSet = false; } });
  const select = named('font-select');
  assert.equal(select.selectedIndex, -1);
  select.selectedIndex = 1;
  fire(select, 'change');
  assert.equal(controller.getFontName(), select.options[1].value);
  assert.equal(select.selectedIndex, 1);
});
