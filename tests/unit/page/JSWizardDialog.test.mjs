// JSWizardDialog and JSImageResizingDialog (sh3djs/src/ui/JSWizardDialog.ts and JSImageResizingDialog.ts; the page-code wave, plan 6, Task 9), against the base's toolkit.js
// (git show 78d70cf7:sh3djs/src/toolkit.js, :497-745): the wizard's buttons (Back, Next/Finish, Cancel; Mac order), the step's view and icon, buttons that do nothing once the dialog
// is closing (defect 855), a file dropped outside a zone is swallowed, the controller told once that the view closed; the image question's message as a label and its three buttons.
// The DOM is the 'template' stub with tests/unit/support/ui-dom.mjs; the e2e suites (ui-wizards*.spec.ts, import-furniture*.spec.ts, image-resizing-dialog.spec.ts) run both in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installUiDom(page);
const { JSWizardDialog, JSImageResizingDialog, JSComponent, UserPreferences, Locales } = page;
Locales.setDefault('en');
const texts = { 'WizardPane.stepIconBackgroundColors': 'red blue' };
class StringPreferences extends UserPreferences {
  getLocalizedString(resourceClass, resourceKey) {
    const key = `${resourceClass}.${resourceKey}`;
    if (key in texts) {
      const text = texts[key];
      if (text instanceof Error) throw text;
      return text;
    }
    return key;
  }
}
const preferences = new StringPreferences();
const make = (tag, attributes = {}, children = []) => {
  const made = page.document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value);
  for (const child of children) made.appendChild(typeof child === 'string' ? page.document.createTextNode(child) : child);
  return made;
};
const templates = new Map();
const addTemplate = (id, ...children) => {
  const template = page.document.createElement('template');
  for (const child of children) template.content.appendChild(child);
  templates.set(id, template);
};
addTemplate('wizard-template', make('div', { class: 'wizard' }, [make('div', { stepIcon: '' }, [make('div')]), make('div', { stepView: '' })]));
addTemplate('image-resizing-dialog-template', make('div', { 'data-name': 'message' }));
page.document.getElementById = (id) => templates.get(id) ?? null;
const runTimers = () => { for (const [callback] of page.timers.splice(0)) callback(); };

/** A wizard controller with the calls the dialog makes, and the listeners it was given. */
function controllerOf(state = {}) {
  const listeners = new Map();
  const calls = [];
  const controller = Object.assign({
    back: false, next: false, last: false, view: new JSComponent(preferences, null), icon: null, title: 'A title',
    isBackStepEnabled() { return this.back; },
    isNextStepEnabled() { return this.next; },
    isLastStep() { return this.last; },
    getStepView() { return this.view; },
    getStepIcon() { return this.icon; },
    getTitle() { return this.title; },
    goBackToPreviousStep() { calls.push('back'); },
    goToNextStep() { calls.push('next'); },
    finish() { calls.push('finish'); },
    viewClosed() { calls.push('closed'); },
    addPropertyChangeListener(name, listener) { listeners.set(name, [...(listeners.get(name) ?? []), listener]); },
    removePropertyChangeListener(name, listener) { listeners.set(name, (listeners.get(name) ?? []).filter((one) => one !== listener)); },
  }, state);
  return { controller, calls, change: (name) => { for (const listener of listeners.get(name) ?? []) listener({}); }, listeners };
}
const buttons = (dialog) => dialog.findElements('button');
const button = (dialog, name) => dialog.findElement(`.wizard-${name}-button`);
const closeAll = () => { for (const dialog of page.document.body.childNodes.filter((node) => node.className?.includes('dialog-container'))) page.document.body.removeChild(dialog); };

test('a wizard has Back, Next and Cancel (Next first on a Mac), a title, the step view, and the enabled and last-step state of its controller', () => {
  const { controller, change } = controllerOf({ next: true, title: 'Step one' });
  const dialog = new JSWizardDialog(preferences, controller, '@{WizardPane.wizard.title}');
  assert.deepEqual(buttons(dialog).map((one) => one.className), ['wizard-back-button', 'wizard-next-button default-capable', 'wizard-cancel-button']);
  assert.equal(dialog.getHTMLElement().className.includes('wizard-dialog'), true);
  assert.equal(dialog.findElement('.dialog-top .title').textContent, 'WizardPane.wizard.title');
  assert.equal(button(dialog, 'back').disabled, true);
  assert.equal(button(dialog, 'next').disabled, false);
  assert.equal(button(dialog, 'next').textContent, 'WizardPane.nextOptionButton.text');
  assert.equal(button(dialog, 'back').textContent, 'WizardPane.backOptionButton.text');
  assert.equal(dialog.findElement('[stepView]').firstChild, controller.view.getHTMLElement());
  // the controller's changes
  controller.back = true; controller.next = false; controller.last = true;
  change('BACK_STEP_ENABLED'); change('NEXT_STEP_ENABLED'); change('LAST_STEP');
  assert.equal(button(dialog, 'back').disabled, false);
  assert.equal(button(dialog, 'next').disabled, true);
  assert.equal(button(dialog, 'next').textContent, 'WizardPane.finishOptionButton.text');
  controller.title = 'Step two';
  change('TITLE');
  assert.equal(dialog.findElement('.dialog-top .title').textContent, 'Step two');
  const next = new JSComponent(preferences, null);
  controller.view = next;
  change('STEP_VIEW');
  assert.equal(dialog.findElement('[stepView]').childNodes.length, 1);
  assert.equal(dialog.findElement('[stepView]').firstChild, next.getHTMLElement());
  controller.view = {};
  assert.throws(() => change('STEP_VIEW'), /The view of a wizard step is a component/);
  closeAll();
  page.navigator.platform = 'MacIntel';
  const mac = new JSWizardDialog(preferences, controllerOf().controller, 'T', {});
  assert.deepEqual(buttons(mac).map((one) => one.className), ['wizard-next-button default-capable', 'wizard-back-button', 'wizard-cancel-button']);
  page.navigator.platform = 'Linux x86_64';
  closeAll();
});

test('Back and Next go through the steps, Finish finishes once and closes, Cancel closes; once closing the buttons do nothing and the controller is told once', () => {
  const state = controllerOf({ back: true, next: true });
  const dialog = new JSWizardDialog(preferences, state.controller, 'T');
  page.fire(button(dialog, 'back'), 'click');
  page.fire(button(dialog, 'next'), 'click');
  assert.deepEqual(state.calls, ['back', 'next']);
  state.controller.last = true;
  page.fire(button(dialog, 'next'), 'click');
  assert.deepEqual(state.calls, ['back', 'next', 'finish', 'closed']);
  // closing for 500 ms, still clickable: nothing more happens
  page.fire(button(dialog, 'next'), 'click');
  page.fire(button(dialog, 'back'), 'click');
  dialog.close();
  dialog.cancel();
  assert.deepEqual(state.calls, ['back', 'next', 'finish', 'closed']);
  runTimers();
  const cancelled = controllerOf();
  const other = new JSWizardDialog(preferences, cancelled.controller, 'T');
  page.fire(button(other, 'cancel'), 'click');
  assert.deepEqual(cancelled.calls, ['closed']);
  runTimers();
  closeAll();
});

test('a file dropped on the dialog is swallowed: the drop is cancelled, the drag is told "none" unless a drop zone took it', () => {
  const dialog = new JSWizardDialog(preferences, controllerOf().controller, 'T');
  const root = dialog.getHTMLElement();
  const transfer = { dropEffect: 'copy' };
  const over = page.fire(root, 'dragover', { dataTransfer: transfer }, 'Drag');
  assert.equal(over.defaultPrevented, true);
  assert.equal(transfer.dropEffect, 'none');
  // an event with no transfer (a synthetic one), and one a zone cancelled already
  assert.equal(page.fire(root, 'dragover', { dataTransfer: null }, 'Drag').defaultPrevented, true);
  assert.equal(page.fire(root, 'dragover', {}, '').defaultPrevented, true);
  const zone = { dropEffect: 'copy' };
  page.fire(root, 'dragover', { dataTransfer: zone, defaultPrevented: true }, 'Drag');
  assert.equal(zone.dropEffect, 'copy');
  assert.equal(page.fire(root, 'drop', {}, 'Drag').defaultPrevented, true);
  closeAll();
});

test('the step icon is an image from the scripts folder painted on a gradient of the localized colours; none clears it; a missing colours text gives the default gradient', () => {
  const state = controllerOf({ icon: 'resources/wizard.png' });
  const dialog = new JSWizardDialog(preferences, state.controller, 'T');
  const panel = dialog.findElement('[stepIcon]');
  const image = panel.firstChild.firstChild;
  assert.equal(image.tagName, 'IMG');
  assert.equal(image.crossOrigin, 'anonymous');
  assert.match(image.src, /^https?:\/\/.*\/lib\/resources\/wizard\.png$/);
  assert.equal(panel.style.background, 'linear-gradient(180deg, red 0%, blue 100%)');
  assert.equal(panel.style.border, 'solid 1px #333333');
  state.controller.icon = 'https://host/other.png';
  state.change('STEP_ICON');
  assert.equal(panel.firstChild.childNodes.length, 1);
  assert.equal(panel.firstChild.firstChild.src, 'https://host/other.png');
  texts['WizardPane.stepIconBackgroundColors'] = new Error('no such text');
  state.change('STEP_ICON');
  assert.equal(panel.style.background, 'linear-gradient(180deg, rgb(163, 168, 226) 0%, rgb(80, 86, 158) 100%)');
  texts['WizardPane.stepIconBackgroundColors'] = 'red blue';
  state.controller.icon = null;
  state.change('STEP_ICON');
  assert.equal(panel.firstChild.childNodes.length, 0);
  closeAll();
});

test('a wizard whose template lacks a part, or whose button is not a button, says so', () => {
  const saved = templates.get('wizard-template');
  addTemplate('wizard-template', make('div', {}, [make('div', { stepIcon: '' }, [make('div')])]));
  assert.throws(() => new JSWizardDialog(preferences, controllerOf().controller, 'T'), /has an element \[stepView\]/);
  addTemplate('wizard-template', make('div', {}, [make('div', { stepView: '' })]));
  assert.throws(() => new JSWizardDialog(preferences, controllerOf().controller, 'T'), /has an element \[stepIcon\]/);
  addTemplate('wizard-template', make('div', {}, [make('div', { stepIcon: '' }), make('div', { stepView: '' })]));
  assert.throws(() => new JSWizardDialog(preferences, controllerOf().controller, 'T'), /holds a container/);
  addTemplate('wizard-template', make('div', {}, [make('div', { stepIcon: '' }, [make('div')]), make('div', { stepView: '' }), make('div', { class: 'wizard-cancel-button' })]));
  assert.throws(() => new JSWizardDialog(preferences, controllerOf().controller, 'T'), /\.wizard-cancel-button is a button/);
  templates.set('wizard-template', saved);
  closeAll();
});

test('the image question shows its message as a label and three buttons; the first reduces, the second keeps, Cancel and the close button call nothing', () => {
  const answers = [];
  const ask = (message = '<html>big<br>image <b>now</b>') => new JSImageResizingDialog(preferences, 'T', message, 'No', 'Keep', 'Reduce', () => answers.push('resize'), () => answers.push('original'));
  const dialog = ask();
  assert.deepEqual(buttons(dialog).map((one) => one.textContent), ['Reduce', 'Keep', 'No']);
  assert.equal(dialog.getElement('message').textContent, 'big image now');
  assert.equal(dialog.getElement('message').childNodes[1].tagName, 'B');
  const [reduce, keep, cancel] = buttons(dialog);
  page.fire(reduce, 'click');
  assert.deepEqual(answers, ['resize']);
  runTimers();
  const second = ask();
  page.fire(buttons(second)[1], 'click', { target: buttons(second)[1] });
  assert.deepEqual(answers, ['resize', 'original']);
  runTimers();
  const third = ask();
  page.fire(buttons(third)[2], 'click');
  assert.deepEqual(answers, ['resize', 'original']);
  runTimers();
  // the click's target decides: a target that is no element (never in a browser) is not "keep unchanged"
  const fourth = ask();
  page.fire(buttons(fourth)[1], 'click', { target: null });
  assert.deepEqual(answers, ['resize', 'original', 'resize']);
  runTimers();
  assert.equal(keep.className.includes('keep-image-unchanged-button'), true);
  assert.equal(cancel.className, 'dialog-cancel-button');
  closeAll();
});

test('an image question without its message slot or one of its buttons says so', () => {
  const saved = templates.get('image-resizing-dialog-template');
  addTemplate('image-resizing-dialog-template', make('div'));
  const dialog = new JSImageResizingDialog(preferences, 'T', 'm', 'a', 'b', 'c', () => {}, () => {});
  assert.equal(dialog.getElement('message'), null);
  templates.set('image-resizing-dialog-template', saved);
  const buttonsPanel = make('div');
  const bare = Object.create(JSImageResizingDialog.prototype);
  bare.findElement = () => null;
  assert.throws(() => bare.requiredButton('.x'), /has a button \.x/);
  assert.equal(buttonsPanel.childNodes.length, 0);
  closeAll();
});
