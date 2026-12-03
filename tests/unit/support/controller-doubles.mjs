// Test doubles for the viewcontroller tests: what a controller takes from the application (preferences, view factory, content
// manager) and nothing of what draws. Each function takes the page returned by loadCore({ application: ['LengthUnit.js',
// 'UserPreferences.js'] }); the real core classes are used everywhere else.
//
//   testPreferences(page)       a UserPreferences (the real hand-written class) whose localized strings are their keys ("key:arg1,arg2"
//                               when the call has format arguments), in English
//   recordingViewFactory(views) a ViewFactory whose createXxx methods record their arguments in .calls and answer views.createXxx
//                               (a function of the arguments) or a view double without behaviour; its constructor carries the
//                               `__interfaces` mark the controllers' overload tests look for, as JSweet marks implementations
//   noView                      a view double that does nothing (every View/DialogView method the controllers call)
//   recordingView(overrides)    a view double whose every method records [name, ...args] in .calls and answers undefined, or
//                               overrides[name](...args): `invokeLater` runs its Runnable at once
//   contentManager()            a ContentManager double (the interface mark, and getPresentationName answering "presented:<name>")
//   plainView(name)             a View double carrying the interface mark (an argument whose overload is chosen by that mark)
//   recorder()                  a PropertyChangeListener that records [propertyName, oldValue, newValue]
//   undoRecorder(page)          a javax.swing.undo.UndoableEditSupport whose posted edits are kept in .edits
//   trace(controller, environment, names)
//                               the property changes of the controller (the listed properties) and of a home environment, in the
//                               order they fire, in a log of [name, old, new] (the environment's names prefixed "ENV ")
export const noView = {
  displayView() {},
  setEnabled() {},
  setVisible() {},
  invokeLater(runnable) { runnable(); },
};

export function testPreferences(page) {
  page.Locale.setDefault('en');
  class TestPreferences extends page.UserPreferences {
    getLocalizedString(_resourceClass, resourceKey, ...args) {
      return args.length === 0 ? resourceKey : `${resourceKey}:${args.join(',')}`;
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

export function recordingView(overrides = {}) {
  const calls = [];
  const target = { calls };
  return new Proxy(target, {
    get(object, name) {
      if (name in object) {
        return object[name];
      }
      if (typeof name !== 'string') {
        return undefined;
      }
      return (...args) => {
        calls.push([name, ...args]);
        if (overrides[name]) {
          return overrides[name](...args);
        }
        if (name === 'invokeLater') {
          args[0]();
        }
        return undefined;
      };
    },
  });
}

export function contentManager() {
  class TestContentManager {
    getPresentationName(name) {
      return `presented:${name}`;
    }
  }
  TestContentManager.__interfaces = ['com.eteks.sweethome3d.viewcontroller.ContentManager'];
  return new TestContentManager();
}

/** A view of the plain View interface (the controllers' overload tests look for the mark), with a name for the assertions. */
export function plainView(name) {
  class TestView {
    constructor() {
      this.name = name;
    }
    displayView() {}
  }
  TestView.__interfaces = ['com.eteks.sweethome3d.viewcontroller.View'];
  return new TestView();
}

export function recorder() {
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

/** Every property change of <code>controller</code> (the properties <code>names</code>) and of the home environment
 *  <code>environment</code>, in the order they fire: [name, old, new] in the returned log; the environment's names start with "ENV ". */
export function trace(controller, environment, names) {
  const log = [];
  const listener = (event) => log.push([`${event.getSource() === environment ? 'ENV ' : ''}${event.getPropertyName()}`,
    event.getOldValue(), event.getNewValue()]);
  for (const name of names) {
    controller.addPropertyChangeListener(name, listener);
  }
  environment.addPropertyChangeListener(listener);
  return log;
}
