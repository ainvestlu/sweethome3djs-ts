// BackendBanner and BackendDialogs (sh3djs/src/ui/BackendBanner.ts and BackendDialogs.ts, written for this fork, no Java original; page-code wave, plan 6, Task 8, rulings P6-D and P6-K):
// what the page tells of the backend contract. The words are those of BackendTexts (English here); the values asserted are the plan's (a banner line per kind, replaced by a new one of its kind,
// every line but the read-only one closed by its button, the banner shown only while it has a line; a conflict dialog whose close button keeps editing; a login dialog whose Log in waits for
// the work to be kept; a name, a time or a message from the backend only ever put in as text). The DOM is the 'template' stub with tests/unit/support/template-dom.mjs; the e2e suites
// (tests/e2e/backend-session.spec.ts, backend-lock.spec.ts and backend-recovery.spec.ts) run both in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installTemplateDom } from '../support/template-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installTemplateDom(page);
page.Locales.setDefault('en');
class Preferences extends page.UserPreferences {
  getLocalizedString(resourceClass, resourceKey) {
    return `${resourceClass}.${resourceKey}`;
  }

  getLanguage() {
    return 'en';
  }
}
const preferences = new Preferences();
const make = (tag, attributes = {}, children = []) => {
  const made = page.document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value);
  for (const child of children) made.appendChild(typeof child === 'string' ? page.document.createTextNode(child) : child);
  return made;
};
const templateOf = (...children) => {
  const template = page.document.createElement('template');
  for (const child of children) template.content.appendChild(child);
  return template;
};
const bannerTemplate = () => templateOf(make('div', { 'data-name': 'lines' }));
const noticeTemplate = () => templateOf(make('p', { 'data-name': 'message' }), make('p', { 'data-name': 'note' }));
const runTimers = () => {
  const due = page.timers.splice(0);
  for (const [callback] of due) callback();
};
// the stub document has no getElementById: a page without the pane of the views answers null (the banner then goes on the body); a test may put a pane in
let pane = null;
page.document.getElementById = (id) => (id === 'plan-3D-view-pane' ? pane : null);
const textOf = (element) => (element.nodeType === 3 ? element.nodeValue : [...element.childNodes].map(textOf).join(''));

test('the banner is placed in the pane of the views when the page has one, so that it stays inside the 3D view; else on the body', () => {
  pane = page.document.createElement('div');
  page.document.body.appendChild(pane);
  try {
    const inPane = new page.BackendBanner(preferences, bannerTemplate());
    assert.equal(inPane.getHTMLElement().parentNode, pane);
  } finally {
    pane = null;
  }
  const onBody = new page.BackendBanner(preferences, bannerTemplate());
  assert.equal(onBody.getHTMLElement().parentNode, page.document.body);
});

test('the banner says nothing until a line comes, then shows the lines in the order they came, each of its kind', () => {
  const banner = new page.BackendBanner(preferences, bannerTemplate());
  const root = banner.getHTMLElement();
  assert.equal(root.classList.contains('backend-banner'), true);
  assert.equal(root.getAttribute('role'), 'status');
  assert.equal(page.document.body.contains(root), true);
  assert.equal(root.classList.contains('visible'), false);
  banner.showReadOnly({ reason: 'lock', holder: 'Ana', since: '2026-12-25T09:05:00Z' });
  banner.lockLost('Ben', null);
  banner.sessionEnded();
  banner.newerFile(7, null);
  banner.renewalFailed(0);
  banner.recovered();
  const lines = banner.getElement('lines');
  assert.deepEqual([...lines.childNodes].map((line) => line.getAttribute('data-name')), ['read-only', 'lock-lost', 'session-ended', 'newer-file', 'renewal-failed', 'recovered']);
  assert.equal(root.classList.contains('visible'), true);
  const text = (kind) => textOf([...lines.childNodes].find((line) => line.getAttribute('data-name') === kind));
  assert.match(text('read-only'), /Ana has been editing this design since .* You can look at it but not save it\./);
  assert.match(text('lock-lost'), /Ben is now editing this design/);
  assert.match(text('session-ended'), /Your login has ended/);
  assert.match(text('newer-file'), /A newer version of this design has been saved/);
  assert.match(text('renewal-failed'), /did not answer/);
  assert.match(text('recovered'), /Unsaved work was recovered/);
});

test('a new line of a kind replaces the one of that kind; a failed renewal is taken down by an answered one; a name or a time from the backend is text, never markup', () => {
  const banner = new page.BackendBanner(preferences, bannerTemplate());
  banner.lockLost('<b>Ana</b>', '<img src=x>');
  banner.lockLost('Ben', null);
  const lines = banner.getElement('lines');
  assert.equal(lines.childNodes.length, 1);
  assert.match(textOf(lines), /Ben is now editing/);
  banner.lockLost('<b>Ana</b>', null);
  const span = lines.firstChild.firstChild;
  assert.equal(span.childNodes.length, 1);
  assert.equal(span.firstChild.nodeType, 3, 'one text node: the markup is shown as it is');
  assert.match(span.firstChild.nodeValue, /<b>Ana<\/b>/);
  banner.renewalFailed(500);
  assert.match(textOf(lines), /error 500/);
  banner.renewed();
  assert.doesNotMatch(textOf(lines), /error 500/);
  banner.renewed();
  assert.equal(lines.childNodes.length, 1, 'a renewal answered with no failed one before it changes nothing');
});

test('every line but the read-only one has a close button that takes it away; with no line left the banner hides', () => {
  const banner = new page.BackendBanner(preferences, bannerTemplate());
  const root = banner.getHTMLElement();
  const lines = banner.getElement('lines');
  banner.showReadOnly({ reason: 'frozen' });
  assert.equal(lines.querySelectorAll('button').length, 0, 'read-only cannot be closed: nothing changes it');
  banner.recovered();
  banner.sessionEnded();
  const buttons = lines.querySelectorAll('button');
  assert.equal(buttons.length, 2);
  assert.equal(buttons[0].getAttribute('aria-label'), 'InternalFrameTitlePane.closeButtonAccessibleName');
  assert.equal(buttons[0].textContent, '\u00d7');
  buttons[0].click();
  assert.deepEqual([...lines.childNodes].map((line) => line.getAttribute('data-name')), ['read-only', 'session-ended']);
  lines.querySelectorAll('button')[0].click();
  assert.deepEqual([...lines.childNodes].map((line) => line.getAttribute('data-name')), ['read-only']);
  assert.equal(root.classList.contains('visible'), true);
  const rights = new page.BackendBanner(preferences, bannerTemplate());
  rights.recovered();
  rights.getElement('lines').querySelectorAll('button')[0].click();
  assert.equal(rights.getHTMLElement().classList.contains('visible'), false);
});

test('a banner template with no element named lines is refused', () => {
  const banner = new page.BackendBanner(preferences, templateOf(make('p')));
  assert.throws(() => banner.recovered(), page.IllegalStateError);
});

// ---- the dialogs
const navigated = [];
const dialogs = new page.BackendDialogs(preferences, noticeTemplate(), { go: (url) => navigated.push(url) });
/** The dialog the last call displayed: its element in the page, after its 100 ms display timer ran. */
function shown() {
  runTimers();
  const found = page.document.body.querySelectorAll('.dialog-container');
  return found[found.length - 1];
}
const buttonsOf = (dialog) => [...dialog.querySelector('.dialog-buttons').childNodes];
const labelsOf = (dialog) => buttonsOf(dialog).map((button) => button.textContent);
const press = (dialog, label) => {
  buttonsOf(dialog).find((button) => button.textContent === label).click();
  runTimers();
};
const titleOf = (dialog) => dialog.querySelector('.title').textContent;

test('a conflict says what happened and offers Save as a new design (when allowed), Save to computer and Keep editing, which closes and changes nothing', () => {
  const chosen = [];
  dialogs.showConflict({ kind: 'conflict', error: 'lock', current: null, holder: 'Ana', since: '2026-12-25T09:05:00Z' },
    { saveAsNew: () => chosen.push('new'), saveToComputer: () => chosen.push('computer') });
  const dialog = shown();
  assert.equal(titleOf(dialog), 'Design taken over');
  assert.match(textOf(dialog.querySelector('p')), /Ana is now editing this design/);
  assert.deepEqual(labelsOf(dialog), ['Save as a new design', 'Save to computer', 'Keep editing']);
  assert.equal(dialog.classList.contains('buttons-3'), true);
  press(dialog, 'Save as a new design');
  assert.deepEqual(chosen, ['new']);
  assert.equal(dialog.classList.contains('visible'), false, 'the dialog closed');

  dialogs.showConflict({ kind: 'conflict', error: 'stale', current: 9, holder: null, since: null }, { saveAsNew: null, saveToComputer: () => chosen.push('computer') });
  const stale = shown();
  assert.equal(titleOf(stale), 'A newer version exists');
  assert.deepEqual(labelsOf(stale), ['Save to computer', 'Keep editing']);
  assert.equal(stale.classList.contains('buttons-2'), true);
  press(stale, 'Keep editing');
  assert.deepEqual(chosen, ['new'], 'Keep editing chooses nothing');
  assert.equal(stale.classList.contains('visible'), false);

  dialogs.showConflict({ kind: 'conflict', error: 'stale', current: 9, holder: null, since: null }, { saveAsNew: null, saveToComputer: () => chosen.push('computer') });
  press(shown(), 'Save to computer');
  assert.deepEqual(chosen, ['new', 'computer']);
});

test('a login that ended: Log in waits for the work to be kept, then goes to the backend\'s login page; Save to computer and Keep editing are there from the start', () => {
  navigated.length = 0;
  let kept = null;
  const computer = [];
  dialogs.showSessionEnded('/login?return=/', (done) => { kept = done; }, () => computer.push('computer'));
  const dialog = shown();
  assert.equal(titleOf(dialog), 'Session ended');
  assert.deepEqual(labelsOf(dialog), ['Log in', 'Save to computer', 'Keep editing']);
  const [login, , cancel] = buttonsOf(dialog);
  assert.equal(login.disabled, true);
  assert.equal(login.classList.contains('default-capable'), true);
  assert.equal(cancel.classList.contains('default-capable'), false);
  assert.equal(textOf(dialog.querySelector("[data-name='note']")), '');
  kept(true);
  assert.equal(login.disabled, false);
  press(dialog, 'Log in');
  assert.deepEqual(navigated, ['/login?return=/']);
  assert.deepEqual(computer, []);
});

test('a login that ended with the work not kept says so in the dialog and keeps Log in off, Save to computer on', () => {
  let kept = null;
  const computer = [];
  dialogs.showSessionEnded('/login', (done) => { kept = done; }, () => computer.push('computer'));
  const dialog = shown();
  kept(false);
  assert.equal(buttonsOf(dialog)[0].disabled, true);
  assert.equal(textOf(dialog.querySelector("[data-name='note']")), page.BackendTexts.get('en').keepFailed);
  press(dialog, 'Save to computer');
  assert.deepEqual(computer, ['computer']);
});

test('a question is answered true by its yes button, false by its no button or by closing the dialog, and answered once', () => {
  const answers = [];
  dialogs.ask('Title', 'Message <b>x</b>', 'Note', 'Yes!', 'No!', (value) => answers.push(value));
  const dialog = shown();
  assert.equal(titleOf(dialog), 'Title');
  assert.equal(dialog.querySelector("[data-name='message']").firstChild.nodeValue, 'Message <b>x</b>');
  assert.deepEqual(labelsOf(dialog), ['Yes!', 'No!']);
  press(dialog, 'Yes!');
  assert.deepEqual(answers, [true]);
  dialogs.ask('Title', 'Message', '', 'Yes', 'No', (value) => answers.push(value));
  press(shown(), 'No');
  dialogs.ask('Title', 'Message', '', 'Yes', 'No', (value) => answers.push(value));
  const third = shown();
  third.querySelector('.dialog-cancel-button').click();
  third.querySelector('.dialog-cancel-button').click();
  runTimers();
  assert.deepEqual(answers, [true, false, false]);
});

test('a message is told in a dialog with a Close button', () => {
  dialogs.tell('A title', 'What happened');
  const dialog = shown();
  assert.equal(titleOf(dialog), 'A title');
  assert.equal(textOf(dialog.querySelector("[data-name='message']")), 'What happened');
  assert.equal(buttonsOf(dialog).length, 1);
  press(dialog, buttonsOf(dialog)[0].textContent);
  assert.equal(dialog.classList.contains('visible'), false);
});

test('a template with no places for the message and the note still makes the dialog', () => {
  const bare = new page.BackendDialogs(preferences, templateOf(make('p')), { go() {} });
  bare.tell('Title', 'Message');
  assert.equal(titleOf(shown()), 'Title');
});

test('a second report of the ended login does not stack another dialog while one is open; once it is closed, a later one shows again', () => {
  const kept = [];
  const count = () => page.document.body.querySelectorAll('.dialog-container').length;
  const before = count();
  dialogs.showSessionEnded('/login', (done) => kept.push(done), () => {});
  const first = shown();
  dialogs.showSessionEnded('/login', (done) => kept.push(done), () => {});
  runTimers();
  assert.equal(count(), before + 1, 'one dialog');
  assert.equal(kept.length, 1, 'the work is kept once');
  press(first, 'Keep editing');
  dialogs.showSessionEnded('/login', (done) => kept.push(done), () => {});
  assert.equal(count(), before + 1, 'a new one after the first was closed');
  assert.equal(kept.length, 2);
  press(shown(), 'Keep editing');
});

test('a newer file that is a version the library published is told by its number', () => {
  const banner = new page.BackendBanner(preferences, bannerTemplate());
  banner.newerFile(7, 3);
  assert.equal(textOf(banner.getElement('lines').firstChild.firstChild), 'The library has published version 3. Saving now would be refused.');
});

test('the line of a library that changed names the version the copy was made from and has a button that compares', () => {
  const banner = new page.BackendBanner(preferences, bannerTemplate());
  let compared = 0;
  banner.libraryChanged(2, () => compared++);
  const row = banner.getHTMLElement().querySelectorAll('.backend-banner-line')[0];
  assert.match(textOf(row), /The library has changed since version 2, the one this copy was made from\./);
  const action = row.querySelectorAll('button')[0];
  assert.equal(textOf(action), 'Compare and take changes');
  action.click();
  assert.equal(compared, 1);
  assert.equal(banner.getHTMLElement().classList.contains('visible'), true, 'the line stays: the dialog may be closed');
});

test('a stale conflict offers to compare first, when the controller can', () => {
  let compared = 0;
  dialogs.showConflict({ kind: 'conflict', error: 'stale', current: 3, holder: null, since: null }, { compare: () => compared++, saveAsNew: null, saveToComputer: () => {} });
  const dialog = shown();
  assert.equal(labelsOf(dialog)[0], 'Compare and take changes');
  press(dialog, 'Compare and take changes');
  assert.equal(compared, 1);
});

test('showChanges shows the dialog of a comparison and tells the ticks', () => {
  const told = [];
  const template = templateOf(make('p', { 'data-name': 'message' }), make('div', { 'data-name': 'changes' }));
  const withChanges = new page.BackendDialogs(preferences, noticeTemplate(), { go() {} }, template);
  const empty = "<?xml version='1.0'?><home version='7400'/>";
  withChanges.showChanges(new page.HomeComparison(empty, empty.replace('/>', "><room id='r'/></home>"), empty), (ticks) => told.push([...ticks]));
  press(shown(), 'Save with the ticked changes');
  assert.deepEqual(told, [['room/r']]);
});
