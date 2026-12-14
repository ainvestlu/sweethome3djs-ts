// The printers shared by the traces of tests/unit/fixtures/shape-controllers/java-output.txt (viewcontroller wave, plan 2, Task 5:
// PolylineController, LabelController and DimensionLineController): each writes a value the way the Java program of that file prints
// it, so that a test compares its lines with the section of the fixture one by one (tests/unit/support/wizard-trace.mjs says what each
// kind of line holds):
//   E <property> <old> <new>     a property change of the controller (listen)
//   S ...                        the state of a controller (the tests' state functions)
//   H ...                        the items of a home and its selection (sel)
// A float prints as Java's Float.toString when the number is a float and as "double(<number>)" when it is not, so a double held where
// Java holds a float shows as a difference (the tracer's float).
//
//   shapeTrace(page, t)   the printers of the page returned by loadCore() and the tracer t of wizard-trace.mjs:
//     name(f)             the text of the Float a scenario passes (Java prints the Float itself: Float.toString of its float)
//     arr(a)              a float[] as Arrays.toString prints it, each element through the tracer's float ("null" for null)
//     names(a)            the same for an array a scenario passes: each element as the float it rounds to
//     ts(style)           a TextStyle as the program's ts prints it
//     enumName(e, v)      the name of a constant of the numeric enum e
//     sel(home)           the selection, the base plan lock and the all-levels flag of a home
//     listen(c, kinds)    a listener on every property of kinds (property name -> 'float', 'floats', 'value' or a numeric enum)
//     listenModel(prefix, object, kinds)   the same for a model object (kinds also 'style'): its events print as "<prefix> <name> <old> <new>"
export function shapeTrace(page, t) {
  const enumName = (e, v) => (v == null ? 'null' : e[v]);
  const name = (f) => (f == null ? 'null' : page.Floats.toString(Math.fround(f)));
  const arr = (a) => (a == null ? 'null' : `[${a.map((v) => t.float(v)).join(', ')}]`);
  const names = (a) => (a == null ? 'null' : `[${a.map((v) => name(v)).join(', ')}]`);
  const ts = (s) => (s == null ? 'null' : `TS(${t.value(s.getFontName())} ${t.float(s.getFontSize())} ${s.isBold()} ${s.isItalic()} ${enumName(page.TextStyle.Alignment, s.getAlignment())})`);
  const sel = (home) => `sel=${home.getSelectedItems().map((i) => `${t.value(i)},`).join('')} locked=${home.isBasePlanLocked()} allLevels=${home.isAllLevelsSelection()}`;
  const listen = (controller, kinds) => {
    for (const property of Object.keys(kinds)) {
      const kind = kinds[property];
      const show = (v) => (v == null ? 'null' : kind === 'float' ? t.float(v) : kind === 'floats' ? arr(v) : typeof kind === 'object' ? kind[v] : t.value(v));
      controller.addPropertyChangeListener(property, (ev) => t.line(`E ${property} ${show(ev.getOldValue())} ${show(ev.getNewValue())}`));
    }
  };
  /** A listener of every property change of the model object <code>object</code> that prints "<prefix> <name> <old> <new>" as the program's recorder does:
   *  the kind of each property by name ('float', 'floats', 'style', a numeric enum, else its value). */
  const listenModel = (prefix, object, kinds) => {
    object.addPropertyChangeListener((ev) => {
      const kind = kinds[ev.getPropertyName()];
      const show = (v) => (v == null ? 'null' : kind === 'float' ? t.float(v) : kind === 'floats' ? arr(v) : kind === 'style' ? ts(v)
        : typeof kind === 'object' ? kind[v] : t.value(v));
      t.line(`${prefix} ${ev.getPropertyName()} ${show(ev.getOldValue())} ${show(ev.getNewValue())}`);
    });
  };
  return { name, arr, names, ts, enumName, sel, listen, listenModel };
}
