// The view factory (sh3djs/src/ui/JSViewFactory.ts; page-code wave, plan 7, step 5): the views of the page's five places, the wizard and its title, and what the page has no view of. The dialogs it
// makes are in Dialogs.test.mjs, the steps of the wizards in Wizards.test.mjs, and DialogsBase.test.mjs compares them with the base's.
import assert from 'node:assert/strict';
import test from 'node:test';
import { dialogPage } from '../support/dialog-page.mjs';
import { dialogWorld } from '../support/dialog-scenes.mjs';

const page = dialogPage();

test('each place of the page has its view, made with what its controller has', () => {
  const { factory, preferences, home } = dialogWorld(page);
  const made = [];
  const names = ['FurnitureCatalogListPanel', 'FurnitureTablePanel', 'PlanComponent', 'HomeComponent3D', 'HomePane'];
  const real = names.map((name) => page[name]);
  for (const name of names) page[name] = class { constructor(...args) { made.push([name, ...args]); if (name === 'HomeComponent3D') this.lightingBar = { setCompassControllers: (give) => made.push(['compass', give]) }; } };
  const catalog = {};
  const controller = {};
  factory.createFurnitureCatalogView(catalog, preferences, controller);
  assert.deepEqual(Object.keys(factory.createFurnitureView(home, preferences, controller)), []);
  const place = page.document.createElement('div');
  place.setAttribute('id', 'furniture-view');
  page.document.body.appendChild(place);
  assert.ok(factory.createFurnitureView(home, preferences, controller) instanceof page.FurnitureTablePanel);
  factory.createPlanView(home, preferences, controller);
  const view3D = factory.createView3D(home, preferences, controller);
  assert.deepEqual(made.map(([name, id]) => `${name} ${id}`), ['FurnitureCatalogListPanel furniture-catalog', 'FurnitureTablePanel furniture-view', 'PlanComponent home-plan', 'HomeComponent3D home-3D-view']);
  assert.ok(made[0][2] === catalog && made[3][4] === null && made[3][5] === controller);
  const undo = new page.UndoableEditSupport();
  const homeController = (view) => ({ getHomeController3D: () => ({ getView: () => view }), getUndoableEditSupport: () => undo });
  assert.ok(factory.createHomeView(home, preferences, homeController({})) instanceof page.HomePane);
  assert.ok(!made.some(([name]) => name === 'compass'));
  factory.createHomeView(home, preferences, homeController(view3D));
  const [, give] = made.find(([name]) => name === 'compass');
  // the bar changes the compass through a new controller each time
  const compass = give();
  assert.ok(compass instanceof page.CompassController && give() !== compass);
  compass.setNorthDirectionInDegrees(45);
  let edits = 0;
  undo.addUndoableEditListener({ undoableEditHappened: () => { edits += 1; } });
  compass.modifyCompass();
  assert.equal(edits, 1);
  // the tabs of the catalogue are the ones the factory was given, none by default
  assert.equal(made[0][5].length, 0);
  const tabs = [{ label: 'A', prefix: 'a#' }, { label: 'B', prefix: null }];
  made.length = 0;
  new page.JSViewFactory(tabs).createFurnitureCatalogView(catalog, preferences, controller);
  assert.equal(made[0][5], tabs);
  names.forEach((name, index) => { page[name] = real[index]; });
});

test('a wizard has the title of its controller, or the one of every wizard', () => {
  const { factory, preferences } = dialogWorld(page);
  const { JSWizardDialog } = page;
  const titles = [];
  page.JSWizardDialog = class { constructor(given, controller, title) { titles.push(title); } };
  for (const title of ['Import', '', null]) factory.createWizardView(preferences, { getTitle: () => title });
  page.JSWizardDialog = JSWizardDialog;
  assert.deepEqual(titles, ['Import', '@{WizardPane.wizard.title}', '@{WizardPane.wizard.title}']);
});

test('what the page doesn\'t do shows nothing, and it has no view of a threaded task', () => {
  const { factory } = dialogWorld(page);
  const shown = page.document.body.childNodes.length;
  for (const name of ['createPageSetupView', 'createPrintPreviewView', 'createPhotoView', 'createPhotosView', 'createVideoView']) factory[name]().displayView({});
  assert.equal(page.document.body.childNodes.length, shown);
  assert.throws(() => factory.createThreadedTaskView(), /no view of a threaded task/);
});
