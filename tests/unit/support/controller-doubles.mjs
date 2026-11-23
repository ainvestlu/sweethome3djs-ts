// Test doubles for the viewcontroller tests: what a controller takes from the application (preferences, view factory, content
// manager) and nothing of what draws. Each function takes the page returned by loadCore({ application: ['LengthUnit.js',
// 'UserPreferences.js'] }); the real core classes are used everywhere else.
//
//   testPreferences(page)       a UserPreferences (the real hand-written class) whose localized strings are their keys, in English
//   recordingViewFactory(views) a ViewFactory whose createXxx methods record their arguments in .calls and answer views.createXxx
//                               (a function of the arguments) or a view double without behaviour; its constructor carries the
//                               `__interfaces` mark the controllers' overload tests look for, as JSweet marks implementations
//   noView                      a view double that does nothing (every View/DialogView method the controllers call)
//   contentManager()            a ContentManager double (the interface mark only: the controllers keep it and hand it to sub-controllers)
//   recorder(page)              a PropertyChangeListener that records [propertyName, oldValue, newValue]
//   undoRecorder(page)          a javax.swing.undo.UndoableEditSupport whose posted edits are kept in .edits
export const noView = {
  displayView() {},
  setEnabled() {},
  setVisible() {},
  invokeLater(runnable) { runnable(); },
};

export function testPreferences(page) {
  page.Locale.setDefault('en');
  class TestPreferences extends page.UserPreferences {
    getLocalizedString(_resourceClass, resourceKey) {
      return resourceKey;
    }
  }
  return new TestPreferences();
}

export function recordingViewFactory(views = {}) {
  const calls = [];
  class RecordingViewFactory {
    constructor() {
      return new Proxy(this, {
        get(target, name) {
          if (typeof name === 'string' && name.startsWith('create') && !(name in target)) {
            return (...args) => {
              calls.push([name, ...args]);
              return views[name] ? views[name](...args) : noView;
            };
          }
          return target[name];
        },
      });
    }
  }
  RecordingViewFactory.__interfaces = ['com.eteks.sweethome3d.viewcontroller.ViewFactory'];
  const factory = new RecordingViewFactory();
  factory.calls = calls;
  return factory;
}

export function contentManager() {
  class TestContentManager {}
  TestContentManager.__interfaces = ['com.eteks.sweethome3d.viewcontroller.ContentManager'];
  return new TestContentManager();
}

export function recorder(page) {
  const events = [];
  const listener = (ev) => events.push([ev.getPropertyName(), ev.getOldValue(), ev.getNewValue()]);
  listener.events = events;
  return listener;
}

export function undoRecorder(page) {
  const support = new page.javax.swing.undo.UndoableEditSupport();
  const edits = [];
  support.addUndoableEditListener({ undoableEditHappened: (ev) => edits.push(ev.getEdit()) });
  support.edits = edits;
  return support;
}
