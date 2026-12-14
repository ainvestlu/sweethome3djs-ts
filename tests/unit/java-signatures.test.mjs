// Unit tests of bin/lib/java-signatures.mjs, the Java signature inventory and call-site audit (docs/AUDIT.md), on small Java
// and TypeScript fixtures written here (the real inventory is generated from git history, which the copy that bin/check-build
// tests does not have; check-build compares the committed inventory itself, `--check`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { scriptSources, extractJava, parseAdapters, buildInventory, auditTypeScript, branchesNamed, checkRecord, checkProblems, TS_NAMES, tsNameOf, javaNameOf, dispatchShapesOf, editsOf, placeShape, readTestNames, readAllowlistHistory, staleTestNames, siteKey } from '../../bin/lib/java-signatures.mjs';
import { testFileDigests } from '../../bin/lib/test-files.mjs';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const MODEL = 'sh3d/src/com/eteks/sweethome3d/model/';

// A minimal adapter written like upstream's (SweetHome3DJSweetAdapter.java): the same calls and the same programmatic rules,
// whose text the generator reads (the parameter counts of the keep-lists come from it).
const ADAPTER = `
public class SweetHome3DJSweetAdapter extends PrinterAdapter {
  public SweetHome3DJSweetAdapter(PrinterAdapter parent) {
    addAnnotation("jsweet.lang.Erased",
        "**.readObject(..)",
        "com.eteks.sweethome3d.model.Base.listed(java.lang.String)",
        "com.eteks.sweethome3d.model.Gone");
    addAnnotation("jsweet.lang.KeepUses",
        "com.eteks.sweethome3d.model.Base.listed(java.lang.String)");
    if ("SweetHome3DJSViewer".equals(System.getProperty("transpilationTarget"))) {
      addAnnotation("jsweet.lang.Erased",
          "com.eteks.sweethome3d.model.Base");
    } else {
      addAnnotation("jsweet.lang.Erased",
          "com.eteks.sweethome3d.model.Base.Update*");
    }
    addAnnotationManager(new AnnotationManager() {
      public Action manageAnnotation(Element element, String annotationType) {
        if (JSweetConfig.ANNOTATION_ERASED.equals(annotationType)) {
          if (element.getKind() == ElementKind.ENUM && element.getSimpleName().toString().endsWith("Property")) {
            return Action.ADD;
          } else if (util().isDeprecated(element)) {
            return Action.ADD;
          } else if (element.getKind() == ElementKind.CONSTRUCTOR && ((QualifiedNameable) element.getEnclosingElement())
              .getQualifiedName().toString().equals("com.eteks.sweethome3d.model.CatalogPieceOfFurniture")) {
            ExecutableElement c = (ExecutableElement) element;
            if (!element.getModifiers().contains(Modifier.PRIVATE)) {
              if (c.getParameters().size() != 3
                  && (c.getParameters().size() != 2 || types().isSameType(c.getParameters().get(1).asType(), util().getType(boolean.class)))) {
                return Action.ADD;
              }
            }
          } else if (element.getKind() == ElementKind.CONSTRUCTOR && ((QualifiedNameable) element.getEnclosingElement())
              .getQualifiedName().toString().equals("com.eteks.sweethome3d.model.CatalogLight")) {
            ExecutableElement c = (ExecutableElement) element;
            if (c.getParameters().size() != 1) {
              return Action.ADD;
            }
          } else if (element.getKind() == ElementKind.CONSTRUCTOR && ((QualifiedNameable) element.getEnclosingElement())
              .getQualifiedName().toString().equals("com.eteks.sweethome3d.model.CatalogDoorOrWindow")) {
            ExecutableElement c = (ExecutableElement) element;
            if (c.getParameters().size() != 2 && c.getParameters().size() != 4) {
              return Action.ADD;
            }
          }
        }
        return Action.VOID;
      }
    });
    addAnnotation(
        "@Replace('this.out = out;')",
        "com.eteks.sweethome3d.model.Base.replacedOne(..)");
  }
  public boolean substituteExecutable(ExecutableElement executable) {
    if (executable.getEnclosingElement().toString().equals("com.eteks.sweethome3d.viewcontroller.HomeController")) {
      switch(executable.getSimpleName().toString()) {
        case "newHomeFromExample":
        case "open":
        case "close":
          if (executable.getParameters().size() > 0) {
            return true;
          }
        case "save":
        case "saveAs":
          if (!executable.getModifiers().contains(Modifier.PUBLIC)) {
            return true;
          }
        case "help":
          print("public ");
          return true;
      }
    }
    if (executable.getSimpleName().toString().equals("addPropertyChangeListener")
        && !hasAnnotationType(executable, JSweetConfig.ANNOTATION_ERASED)
        && executable.getEnclosingElement().toString().equals("com.eteks.sweethome3d.model.HomeObject")) {
      return true;
    }
    if (executable.getSimpleName().toString().equals("removePropertyChangeListener")
        && !hasAnnotationType(executable, JSweetConfig.ANNOTATION_ERASED)
        && executable.getEnclosingElement().toString().equals("com.eteks.sweethome3d.model.HomeObject")) {
      return true;
    }
    return super.substituteExecutable(executable);
  }
}
`;
const SAX_ADAPTER = `
public class SAXParserJSweetAdapter extends PrinterAdapter {
  public SAXParserJSweetAdapter(PrinterAdapter parent) {
    addAnnotation(
        "@Replace('return this.buffer;')",
        "com.eteks.sweethome3d.model.Base.chars()");
  }
}
`;
const ADAPTERS = [
  { path: 'adapter/SweetHome3DJSweetAdapter.java', text: ADAPTER },
  { path: 'adapter/SAXParserJSweetAdapter.java', text: SAX_ADAPTER },
];

const BASE = `package com.eteks.sweethome3d.model;

import java.util.List;
import java.beans.PropertyChangeListener;

/**
 * A base class.
 */
public abstract class Base<T> implements Selectable {
  public Base(String name) {
    this(name, 0);
  }

  public Base(String name, float size) {
  }

  /**
   * Old.
   * @deprecated use the other one
   */
  public Base(int code) {
  }

  public void move(float dx, float dy) {
  }

  public void move(float dx) {
  }

  @Deprecated
  public void old() {
  }

  public void shared(int a) {
  }

  public void single(List<String> names, T value, float... sizes) {
  }

  protected void listed(String s) {
  }

  void replacedOne(String s, int[] values, String legacy[]) {
  }

  void chars() {
  }

  private void hidden(int a) {
  }

  private void readObject(java.io.ObjectInputStream in) {
  }

  @Deprecated
  public Base(long code) {
  }

  public static class Inner {
    Inner(PropertyChangeListener listener) {
    }

    public void inner(Base.Inner other) {
    }
  }

  public enum SortableProperty { NAME, SIZE }

  public enum Kind { A, B }

  public static class UpdateInfo {
    public UpdateInfo() {
    }
  }

  public interface Visitor {
    void visit(Base<?> base);
  }
}
`;
const SUB = `package com.eteks.sweethome3d.model;

public class Sub extends Base<String> {
  public Sub() {
    super("sub");
  }

  public void shared(String s) {
  }

  public void kind(Kind kind, SortableProperty property) {
  }
}
`;
const SELECTABLE = `package com.eteks.sweethome3d.model;

public interface Selectable {
  public abstract void move(float dx, float dy);
}
`;
const DOOR = `package com.eteks.sweethome3d.model;

public class CatalogDoorOrWindow {
  public CatalogDoorOrWindow(String name, float width) {
    this(name, width, 1, false);
  }

  public CatalogDoorOrWindow(String name, float width, float depth) {
  }

  public CatalogDoorOrWindow(String name, float width, float depth, boolean cut) {
  }
}
`;
const GONE = `package com.eteks.sweethome3d.model;

public class Gone {
  public Gone() {
  }
}
`;
const JAVA = [
  { path: MODEL + 'Base.java', text: BASE },
  { path: MODEL + 'Sub.java', text: SUB },
  { path: MODEL + 'Selectable.java', text: SELECTABLE },
  { path: MODEL + 'CatalogDoorOrWindow.java', text: DOOR },
  { path: MODEL + 'Gone.java', text: GONE },
];

const memberOf = (inventory, qname, id) => {
  const type = inventory.classes.find((c) => c.java === qname);
  assert.ok(type, `no class ${qname}`);
  const member = type.members.find((m) => m.id === id);
  assert.ok(member, `no member ${id} in ${qname}: ${type.members.map((m) => m.id).join(', ')}`);
  return member;
};

test('extractJava lists the types, nested types included, with their constructors and methods in source order', () => {
  const { types } = extractJava(BASE, MODEL + 'Base.java');
  assert.deepEqual(types.map((t) => [t.qname, t.kind]), [
    ['com.eteks.sweethome3d.model.Base', 'class'],
    ['com.eteks.sweethome3d.model.Base.Inner', 'class'],
    ['com.eteks.sweethome3d.model.Base.SortableProperty', 'enum'],
    ['com.eteks.sweethome3d.model.Base.Kind', 'enum'],
    ['com.eteks.sweethome3d.model.Base.UpdateInfo', 'class'],
    ['com.eteks.sweethome3d.model.Base.Visitor', 'interface'],
  ]);
  const base = types[0];
  assert.deepEqual(base.members.map((m) => `${m.kind} ${m.name}/${m.params.length} ${m.access} line ${m.line}`), [
    'constructor Base/1 public line 10',
    'constructor Base/2 public line 14',
    'constructor Base/1 public line 21',
    'method move/2 public line 24',
    'method move/1 public line 27',
    'method old/0 public line 31',
    'method shared/1 public line 34',
    'method single/3 public line 37',
    'method listed/1 protected line 40',
    'method replacedOne/3 package line 43',
    'method chars/0 package line 46',
    'method hidden/1 private line 49',
    'method readObject/1 private line 52',
    'constructor Base/1 public line 56',
  ]);
  // this(...) of a constructor is kept with its argument texts (to follow a delegation chain)
  assert.deepEqual(base.members[0].thisCall, ['name', '0']);
  assert.equal(base.members[1].thisCall, null);
  // an interface method is public, a nested interface's too
  assert.equal(types[5].members[0].access, 'public');
});

test('extractJava sees @Deprecated and the @deprecated Javadoc tag, and keeps the raw parameter types', () => {
  const base = extractJava(BASE, MODEL + 'Base.java').types[0];
  const byLine = (line) => base.members.find((m) => m.line === line);
  assert.equal(byLine(21).deprecated, 'javadoc');
  assert.equal(byLine(31).deprecated, 'annotation');
  assert.equal(byLine(10).deprecated, null);
  assert.deepEqual(byLine(37).params.map((p) => [p.raw, p.varargs]), [['List', false], ['T', false], ['float[]', true]]);
  assert.deepEqual(byLine(43).params.map((p) => p.raw), ['String', 'int[]', 'String[]']);
});

test('extractJava gives a class without a constructor its implicit default constructor', () => {
  const { types } = extractJava('package p;\npublic class A {\n  public void f() {}\n}\n', 'sh3d/src/p/A.java');
  assert.deepEqual(types[0].members.map((m) => [m.kind, m.params.length, m.implicit === true, m.access]),
    [['constructor', 0, true, 'public'], ['method', 0, false, 'public']]);
});

test('parseAdapters reads the erase lists outside the viewer-only branch, the keep-lists and the @Replace targets', () => {
  const rules = parseAdapters(ADAPTERS);
  assert.deepEqual(rules.erased.map((r) => r.pattern), [
    '**.readObject(..)',
    'com.eteks.sweethome3d.model.Base.listed(java.lang.String)',
    'com.eteks.sweethome3d.model.Gone',
    'com.eteks.sweethome3d.model.Base.Update*',
  ]);
  assert.deepEqual(rules.keepUses.map((r) => r.pattern), ['com.eteks.sweethome3d.model.Base.listed(java.lang.String)']);
  assert.deepEqual(rules.replaced.map((r) => r.pattern), [
    'com.eteks.sweethome3d.model.Base.replacedOne(..)',
    'com.eteks.sweethome3d.model.Base.chars()',
  ]);
  assert.deepEqual(rules.keepLists.CatalogDoorOrWindow.counts, [2, 4]);
  assert.deepEqual(rules.keepLists.CatalogLight.counts, [1]);
  // the 2-parameter constructor of CatalogPieceOfFurniture is kept only when its 2nd parameter is not a boolean
  assert.deepEqual(rules.keepLists.CatalogPieceOfFurniture.counts, [3, 2]);
  assert.equal(rules.keepLists.CatalogPieceOfFurniture.nonBooleanCount, 2);
  assert.equal(rules.keepLists.CatalogPieceOfFurniture.nonBooleanAt, 1);
  assert.equal(rules.erased[0].at, 'adapter/SweetHome3DJSweetAdapter.java:5');
});

test('buildInventory marks each member kept, erased (with the adapter rule) or replaced', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const B = 'com.eteks.sweethome3d.model.Base';
  assert.equal(memberOf(inventory, B, 'Base(java.lang.String)').adapter, 'kept');
  // @Deprecated erases (util().isDeprecated sees the annotation); the Javadoc tag alone does not: upstream's JSweet output
  // has every member of the core deprecated by the tag alone
  assert.equal(memberOf(inventory, B, 'Base(long)').adapter, 'erased(deprecated)');
  assert.equal(memberOf(inventory, B, 'old()').adapter, 'erased(deprecated)');
  assert.equal(memberOf(inventory, B, 'Base(int)').adapter, 'kept');
  assert.equal(memberOf(inventory, B, 'Base(int)').deprecated, 'javadoc');
  assert.equal(memberOf(inventory, B, 'listed(java.lang.String)').adapter,
    'erased(list "com.eteks.sweethome3d.model.Base.listed(java.lang.String)", uses kept)');
  assert.equal(memberOf(inventory, B, 'replacedOne(java.lang.String,int[],java.lang.String[])').adapter, 'replaced(@Replace)');
  assert.equal(memberOf(inventory, B, 'chars()').adapter, 'replaced(@Replace)');
  // private members are not in the inventory
  assert.equal(inventory.classes.find((c) => c.java === B).members.some((m) => m.name === 'hidden' || m.name === 'readObject'), false);
  // parameter types are resolved: imports, type parameters (erased to their bound), nested types, varargs as arrays
  assert.equal(memberOf(inventory, B, 'single(java.util.List,java.lang.Object,float[])').adapter, 'kept');
  assert.equal(memberOf(inventory, B + '.Inner', 'Inner(java.beans.PropertyChangeListener)').adapter, 'kept');
  assert.equal(memberOf(inventory, B + '.Inner', 'inner(com.eteks.sweethome3d.model.Base.Inner)').adapter, 'kept');
  // a type erased by a list, or by the *Property enum rule, takes its members along
  assert.equal(inventory.classes.find((c) => c.java === B + '.UpdateInfo').adapter,
    'erased(list "com.eteks.sweethome3d.model.Base.Update*")');
  assert.equal(memberOf(inventory, B + '.UpdateInfo', 'UpdateInfo()').adapter, 'erased(type erased)');
  assert.equal(inventory.classes.find((c) => c.java === B + '.SortableProperty').adapter, 'erased(*Property enum)');
  assert.equal(inventory.classes.find((c) => c.java === 'com.eteks.sweethome3d.model.Gone').adapter,
    'erased(list "com.eteks.sweethome3d.model.Gone")');
  // the keep-list of CatalogDoorOrWindow constructors
  const D = 'com.eteks.sweethome3d.model.CatalogDoorOrWindow';
  assert.equal(memberOf(inventory, D, 'CatalogDoorOrWindow(java.lang.String,float)').adapter, 'kept');
  assert.equal(memberOf(inventory, D, 'CatalogDoorOrWindow(java.lang.String,float,float)').adapter,
    'erased(keep-list: CatalogDoorOrWindow constructors of 2, 4 parameters)');
  assert.equal(memberOf(inventory, D, 'CatalogDoorOrWindow(java.lang.String,float,float,boolean)').adapter, 'kept');
});

test('buildInventory puts constructors and every shape of a name overloaded in the class or its hierarchy in wave 1', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const B = 'com.eteks.sweethome3d.model.Base';
  const S = 'com.eteks.sweethome3d.model.Sub';
  assert.equal(memberOf(inventory, B, 'Base(java.lang.String)').scope, 'wave1');
  assert.equal(memberOf(inventory, B, 'move(float,float)').scope, 'wave1');
  assert.equal(memberOf(inventory, B, 'move(float)').scope, 'wave1');
  // the interface's move(float, float) is overloaded across the hierarchy of Base, which implements it
  assert.equal(memberOf(inventory, 'com.eteks.sweethome3d.model.Selectable', 'move(float,float)').scope, 'wave1');
  // shared(int) in Base and shared(String) in Sub: overloaded across the hierarchy, both in wave 1
  assert.equal(memberOf(inventory, B, 'shared(int)').scope, 'wave1');
  assert.equal(memberOf(inventory, S, 'shared(java.lang.String)').scope, 'wave1');
  // a private overload counts for the class that declares it (the dispatcher includes it): hidden(int) is private, so
  // no public shape is overloaded by it; single(...) has one shape
  assert.equal(memberOf(inventory, B, 'single(java.util.List,java.lang.Object,float[])').scope, 'later');
  assert.equal(memberOf(inventory, S, 'kind(com.eteks.sweethome3d.model.Base.Kind,com.eteks.sweethome3d.model.Base.SortableProperty)').scope, 'later');
  // the implicit constructor of a nested class, and Sub's own constructor
  assert.equal(memberOf(inventory, S, 'Sub()').scope, 'wave1');
});

test('buildInventory follows this(...) and flags a kept constructor whose delegation reaches an erased one', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  // CatalogDoorOrWindow(String, float) delegates to the 4-argument one, which is kept: its chain is whole
  const D = 'com.eteks.sweethome3d.model.CatalogDoorOrWindow';
  assert.deepEqual(memberOf(inventory, D, 'CatalogDoorOrWindow(java.lang.String,float)').delegatesTo,
    ['CatalogDoorOrWindow(java.lang.String,float,float,boolean)']);
  assert.equal(inventory.predicted.some((d) => d.kind === 'body-lost'), false);
  // Base(String) delegates to Base(String, float) (0 is an int, converted to float): kept
  assert.deepEqual(memberOf(inventory, 'com.eteks.sweethome3d.model.Base', 'Base(java.lang.String)').delegatesTo,
    ['Base(java.lang.String,float)']);
  // the same chain into an erased constructor loses the body: JSweet inlines this(...) and prints nothing for an erased
  // target (a prediction: auditTypeScript checks the TS branch, which a later fix may have restored)
  const lost = buildInventory({
    java: [{ path: MODEL + 'CatalogDoorOrWindow.java', text: DOOR.replace('this(name, width, 1, false)', 'this(name, width, 1)') }],
    adapters: ADAPTERS,
  });
  assert.deepEqual(lost.predicted.map((d) => [d.kind, d.member]), [
    ['body-lost', 'com.eteks.sweethome3d.model.CatalogDoorOrWindow#CatalogDoorOrWindow(java.lang.String,float)'],
  ]);
});

// ---- TypeScript side: the dispatchers JSweet wrote, matched against the Java shapes and against the calls ----

const TS_BASE = `class Base {
    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.model.Selectable"];

    public constructor(name?: any, size?: any) {
        if (((typeof name === 'string') || name === null) && ((typeof size === 'number') || size === null)) {
            let __args = arguments;
        } else if (((typeof name === 'string') || name === null) && size === undefined) {
            let __args = arguments;
        } else throw new Error('invalid overload');
    }

    public move$float$float(dx: number, dy: number) {
    }

    public move(dx?: any, dy?: any) {
        if (((typeof dx === 'number') || dx === null) && ((typeof dy === 'number') || dy === null)) {
            return <any>this.move$float$float(dx, dy);
        } else if (((typeof dx === 'number') || dx === null) && dy === undefined) {
            return <any>this.move$float(dx);
        } else throw new Error('invalid overload');
    }

    public move$float(dx: number) {
    }

    public shared(a: number) {
    }

    public replacedOne(s: string, values: number[], legacy: string[]) {
    }

    public chars() {
    }

    public single(names: Array<string>, value: any, ...sizes: number[]) {
    }
}

namespace Base {
    export class Inner {
        public constructor(listener: any) {
        }

        public inner(other: Base.Inner) {
        }
    }
}
`;
const TS_SUB = `class Sub extends Base {
    public constructor() {
        super("sub");
    }

    public shared$java_lang_String(s: string) {
    }

    public shared(s?: any) {
        if (((typeof s === 'string') || s === null)) {
            return <any>this.shared$java_lang_String(s);
        } else if (((typeof s === 'number') || s === null)) {
            super.shared(s);
        } else throw new Error('invalid overload');
    }

    public kind(kind: number, property: string) {
    }
}
`;
const TS_SELECTABLE = `interface Selectable {
    move(dx?: any, dy?: any): any;
}
`;
const TS_DOOR = `class CatalogDoorOrWindow {
    public constructor(name?: any, width?: any, depth?: any, cut?: any) {
        if (((typeof name === 'string') || name === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof cut === 'boolean') || cut === null)) {
        } else throw new Error('invalid overload');
    }
}
`;
const CALLS = `function calls(base: Base, sub: Sub, anything: any) {
    new Base("a", 1);
    new Base("a");
    new Base(1);
    new Base(anything);
    base.move(1, 2);
    base.move("x");
    sub.shared("s");
    sub.shared(3);
    sub.shared(true);
    new CatalogDoorOrWindow("door", 80);
    anything.move("x");
    anything.move(1, 2);
}
`;
const TS_FILES = [
  { path: 'sh3djs/src/core/model/Selectable.ts', text: TS_SELECTABLE },
  { path: 'sh3djs/src/core/model/Base.ts', text: TS_BASE },
  { path: 'sh3djs/src/core/model/Sub.ts', text: TS_SUB },
  { path: 'sh3djs/src/core/model/CatalogDoorOrWindow.ts', text: TS_DOOR },
  { path: 'sh3djs/src/core/model/Calls.ts', text: CALLS },
];

test('auditTypeScript finds the TS branch each kept Java shape reaches, and reports a kept shape no branch accepts', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const audit = auditTypeScript({ inventory, ts: TS_FILES, js: [] });
  const B = 'com.eteks.sweethome3d.model.Base';
  assert.equal(memberOf(audit.inventory, B, 'Base(java.lang.String,float)').ts, 'branch 1');
  assert.equal(memberOf(audit.inventory, B, 'Base(java.lang.String)').ts, 'branch 2');
  assert.equal(memberOf(audit.inventory, B, 'move(float,float)').ts, 'branch 1 -> move$float$float');
  assert.equal(memberOf(audit.inventory, B, 'move(float)').ts, 'branch 2 -> move$float');
  // Base.shared(int) is a plain method; through Sub's dispatcher it is reached by its super branch
  assert.equal(memberOf(audit.inventory, B, 'shared(int)').ts, 'method');
  assert.equal(memberOf(audit.inventory, 'com.eteks.sweethome3d.model.Sub', 'shared(java.lang.String)').ts,
    'branch 1 -> shared$java_lang_String');
  // CatalogDoorOrWindow(String, float) is kept, but the TS constructor has no branch for 2 arguments
  const D = 'com.eteks.sweethome3d.model.CatalogDoorOrWindow';
  assert.equal(memberOf(audit.inventory, D, 'CatalogDoorOrWindow(java.lang.String,float)').ts, 'missing');
  assert.equal(memberOf(audit.inventory, D, 'CatalogDoorOrWindow(java.lang.String,float,float,boolean)').ts, 'branch 1');
  assert.ok(audit.defects.some((d) => d.kind === 'kept-without-branch'
    && d.member === D + '#CatalogDoorOrWindow(java.lang.String,float)'));
});

test('auditTypeScript matches every call to a constructor or overloaded method, by count and by the types it can see', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const audit = auditTypeScript({ inventory, ts: TS_FILES, js: [] });
  const at = (line) => `sh3djs/src/core/model/Calls.ts:${line}`;
  const defects = audit.defects.filter((d) => d.kind === 'call').map((d) => d.at);
  const unverified = audit.unverified.map((u) => u.at);
  // new Base(1): no branch takes a number first; base.move("x"): no branch takes a string; sub.shared(true): no branch;
  // new CatalogDoorOrWindow("door", 80): no 2-argument branch
  assert.deepEqual(defects, [at(4), at(7), at(10), at(11)]);
  // new Base(anything): an argument of type any could be a string; anything.move("x"): the receiver is untyped, and no
  // core dispatcher of move takes it (it may be another object's move); anything.move(1, 2) is taken by every core
  // dispatcher of move (Base's), so it is matched whatever the receiver
  assert.deepEqual(unverified, [at(5), at(12)]);
  // lines 2, 3, 6, 8, 9, 13 and super("sub") in Sub's constructor, a call of Base's constructor too; the calls a dispatcher
  // makes to its own implementations (this.move$float(dx), super.shared(s)) are not call sites
  assert.equal(audit.calls.matched, 7);
  // the counts land in the inventory
  assert.equal(memberOf(audit.inventory, 'com.eteks.sweethome3d.model.Base', 'Base(java.lang.String)').calls, 2);
  assert.equal(memberOf(audit.inventory, 'com.eteks.sweethome3d.model.Base', 'shared(int)').calls, 1);
});

test('auditTypeScript follows JS calls of core constructors through Class.call(this, ...) and reads JSDoc types', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const js = `/** @param {Base} base */
function Extended(base) {
  Base.call(this, "x", 2);
  Base.call(this, 2);
  base.move(1, 2);
}
`;
  const audit = auditTypeScript({ inventory, ts: TS_FILES, js: [{ path: 'sh3djs/src/Extended.js', text: js }] });
  const jsDefects = audit.defects.filter((d) => d.kind === 'call' && d.at.startsWith('sh3djs/src/Extended.js'));
  assert.deepEqual(jsDefects.map((d) => d.at), ['sh3djs/src/Extended.js:4']);
  assert.equal(audit.unverified.some((u) => u.at.startsWith('sh3djs/src/Extended.js')), false);
});

test('auditTypeScript marks an erased wave-1 shape that nothing calls exempt, and a kept one waiting for tests', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const audit = auditTypeScript({ inventory, ts: TS_FILES, js: [] });
  const B = 'com.eteks.sweethome3d.model.Base';
  const erased = memberOf(audit.inventory, B, 'Base(long)');
  assert.equal(erased.exempt, 'erased(deprecated), no call reaches it');
  assert.equal(erased.tests, undefined);
  assert.deepEqual(memberOf(audit.inventory, B, 'Base(java.lang.String)').tests, []);
  // a later member has neither slot
  const later = memberOf(audit.inventory, B, 'single(java.util.List,java.lang.Object,float[])');
  assert.equal('tests' in later || 'exempt' in later, false);
});

test('auditTypeScript marks a wave-1 member of an erased type that nothing calls exempt, with its own reason', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const audit = auditTypeScript({ inventory, ts: TS_FILES, js: [] });
  const info = memberOf(audit.inventory, 'com.eteks.sweethome3d.model.Base.UpdateInfo', 'UpdateInfo()');
  assert.equal(info.scope, 'wave1');
  assert.equal(info.exempt, 'erased (type erased), no call reaches it');
  assert.equal(info.tests, undefined);
});

test('auditTypeScript reports a kept constructor whose TS branch only sets field defaults, and notes one a fix restored', () => {
  const java = [{ path: MODEL + 'CatalogDoorOrWindow.java', text: DOOR.replace('this(name, width, 1, false)', 'this(name, width, 1)') }];
  const inventory = buildInventory({ java, adapters: ADAPTERS });
  const twoArguments = (body) => TS_DOOR.replace("} else throw", `} else if (((typeof name === 'string') || name === null) && ((typeof width === 'number') || width === null) && depth === undefined && cut === undefined) {
            let __args = arguments;
            ${body}
        } else throw`);
  const hollow = auditTypeScript({ inventory, ts: [{ path: 'sh3djs/src/core/model/CatalogDoorOrWindow.ts',
    text: twoArguments('if (this.name === undefined) { this.name = null; }') }], js: [] });
  const D = 'com.eteks.sweethome3d.model.CatalogDoorOrWindow#CatalogDoorOrWindow(java.lang.String,float)';
  assert.deepEqual(hollow.defects.map((d) => [d.kind, d.member]), [['body-lost', D]]);
  const restored = auditTypeScript({ inventory, ts: [{ path: 'sh3djs/src/core/model/CatalogDoorOrWindow.ts',
    text: twoArguments('if (this.name === undefined) { this.name = null; }\n            this.name = name;') }], js: [] });
  assert.deepEqual(restored.defects, []);
  assert.deepEqual(restored.notes.map((n) => [n.kind, n.member]), [['body-restored', D]]);
});

test('auditTypeScript types the arguments a constructor branch passes on from its own tested parameters', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const sub = TS_SUB.replace(`    public constructor() {
        super("sub");
    }`, `    public constructor(name?: any) {
        if (((typeof name === 'string') || name === null)) {
            let __args = arguments;
            let copy: any = __args[0];
            super(copy);
        } else if (name === undefined) {
            super(name, 1);
        } else throw new Error('invalid overload');
    }`);
  const audit = auditTypeScript({ inventory, ts: TS_FILES.map((f) => (f.path.endsWith('Sub.ts') ? { ...f, text: sub } : f)), js: [] });
  // super(copy): copy is __args[0], a string or null in that branch: Base's branch 2; super(name, 1): name is undefined there,
  // which no branch of Base takes first
  assert.deepEqual(audit.unverified.filter((u) => u.at.startsWith("sh3djs/src/core/model/Sub.ts")), []);
  assert.deepEqual(audit.defects.filter((d) => d.at && d.at.startsWith('sh3djs/src/core/model/Sub.ts')).map((d) => d.at), ['sh3djs/src/core/model/Sub.ts:8']);
});

// ---- a second fixture: static and instance overloads, default parameters, inner classes, enums, JSweet's `any` fields ----

const STYLED = `package com.eteks.sweethome3d.model;

import java.util.List;

public class Styled {
  private String name;
  private List<String> names;

  public Styled() {
  }

  public void derive(float size) {
  }

  public void derive(Kind kind) {
  }

  public void write(String attribute, float value) {
  }

  public void write(String attribute, Float value) {
  }

  public float getScale() {
    return getScale(1, 2);
  }

  public static float getScale(float a, float b) {
    return a / b;
  }

  public void join(Base base) {
    join(base, true);
  }

  private void join(Base base, boolean detach) {
  }

  public enum Kind { LEFT, RIGHT }

  public class Part {
    public Part(int index) {
    }
  }
}
`;
const TS_STYLED = `class Styled {
    /*private*/ name: any;
    /*private*/ names: any;

    public constructor() {
    }

    public derive(size?: any) {
        if (((typeof size === 'number') || size === null)) {
            return <any>this.derive$com_eteks_sweethome3d_model_Styled_Kind(size);
        } else if (((typeof size === 'number') || size === null)) {
            return <any>this.derive$float(size);
        } else throw new Error('invalid overload');
    }

    public derive$float(size: number) {
    }

    public derive$com_eteks_sweethome3d_model_Styled_Kind(kind: Styled.Kind) {
    }

    public write(attribute?: any, value?: any) {
        if (((typeof attribute === 'string') || attribute === null) && ((typeof value === 'number') || value === null)) {
            return <any>this.write$java_lang_String$java_lang_Float(attribute, value);
        } else if (((typeof attribute === 'string') || attribute === null) && ((typeof value === 'number') || value === null)) {
            return <any>this.write$java_lang_String$float(attribute, value);
        } else throw new Error('invalid overload');
    }

    public write$java_lang_String$float(attribute: string, value: number) {
    }

    public write$java_lang_String$java_lang_Float(attribute: string, value: number) {
    }

    public getScale(): number {
        return Styled.getScale(1, 2);
    }

    public static getScale(a: number, b: number): number {
        return a / b;
    }

    public join(base: Base, detach: boolean = true) {
    }

    public uses() {
        this.derive(2);
        this.derive(Styled.Kind.LEFT);
        Styled.getScale(3, 4);
        this.join(null);
        new Base(this.name, 1);
        new Base(this.names[0], 1);
        new Styled.Part(this, 3);
    }
}

namespace Styled {
    export enum Kind {
        LEFT, RIGHT
    }

    export class Part {
        public __parent: any;
        public constructor(__parent: any, index: number) {
            this.__parent = __parent;
        }
    }
}
`;

test('auditTypeScript keeps static and instance methods apart, treats default parameters as optional, passes __parent to inner classes', () => {
  const inventory = buildInventory({ java: [...JAVA, { path: MODEL + 'Styled.java', text: STYLED }], adapters: ADAPTERS });
  const audit = auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Styled.ts', text: TS_STYLED }], js: [] });
  const S = 'com.eteks.sweethome3d.model.Styled';
  assert.equal(memberOf(audit.inventory, S, 'getScale()').ts, 'method');
  assert.equal(memberOf(audit.inventory, S, 'getScale(float,float)').ts, 'method');
  assert.equal(memberOf(audit.inventory, S, 'join(com.eteks.sweethome3d.model.Base)').ts, 'method');
  assert.equal(memberOf(audit.inventory, S + '.Part', 'Part(int)').ts, 'method');
  const at = (line) => `sh3djs/src/core/model/Styled.ts:${line}`;
  const stylesDefects = audit.defects.filter((d) => d.at && d.at.startsWith('sh3djs/src/core/model/Styled.ts'));
  // this.derive(2): a plain number reaches derive(Kind), Java would run derive(float)
  assert.deepEqual(stylesDefects.map((d) => [d.kind, d.at]), [['call', at(48)]]);
  assert.match(stylesDefects[0].detail, /argument 1 is a number, not a Kind/);
  // Styled.getScale(3, 4), this.join(null), new Styled.Part(this, 3) are matched; new Base(this.name, 1) and
  // new Base(this.names[0], 1): the fields are typed any in the TS, their Java types (String, List<String>) decide
  assert.deepEqual(audit.unverified.filter((u) => u.at.startsWith('sh3djs/src/core/model/Styled.ts')), []);
  // Styled.getScale(1, 2) in getScale() and Styled.getScale(3, 4)
  assert.equal(memberOf(audit.inventory, S, 'getScale(float,float)').calls, 2);
});

test('auditTypeScript reports a kept shape the dispatcher hands to another one, unless they differ only by boxing', () => {
  const inventory = buildInventory({ java: [...JAVA, { path: MODEL + 'Styled.java', text: STYLED }], adapters: ADAPTERS });
  const audit = auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Styled.ts', text: TS_STYLED }], js: [] });
  const S = 'com.eteks.sweethome3d.model.Styled';
  // derive(float): an enum is a number in JS, the dispatcher's first number branch is derive(Kind)'s
  assert.deepEqual(audit.defects.filter((d) => d.kind === 'shadowed').map((d) => d.member), [`${S}#derive(float)`]);
  // write(String, float) reaches write(String, Float): the same output for a value that is not null
  assert.deepEqual(audit.notes.filter((n) => n.kind.startsWith('shadowed')).map((n) => [n.kind, n.member]),
    [['shadowed-by-boxed-twin', `${S}#write(java.lang.String,float)`]]);
});

test('auditTypeScript reads a dispatcher test `E[p] !== undefined` as "p is a value of the enum E" (TextStyle.deriveStyle)', () => {
  // the fix of TextStyle.deriveStyle (docs/AUDIT.md, defect 5): only a value of the enum goes to derive(Kind), any other number
  // to derive(float); a plain number may be a value of the enum, so the float shape is sure only through derive$float
  const guarded = TS_STYLED.replace(`        if (((typeof size === 'number') || size === null)) {
            return <any>this.derive$com_eteks_sweethome3d_model_Styled_Kind(size);`,
  `        if (((typeof size === 'number' && Styled.Kind[size] !== undefined) || size === null)) {
            return <any>this.derive$com_eteks_sweethome3d_model_Styled_Kind(size);`);
  assert.notEqual(guarded, TS_STYLED);
  const inventory = buildInventory({ java: [...JAVA, { path: MODEL + 'Styled.java', text: STYLED }], adapters: ADAPTERS });
  const audit = auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Styled.ts', text: guarded }], js: [] });
  const S = 'com.eteks.sweethome3d.model.Styled';
  assert.equal(memberOf(audit.inventory, S, `derive(${S}.Kind)`).ts, `branch 1 -> derive$com_eteks_sweethome3d_model_Styled_Kind`);
  assert.equal(memberOf(audit.inventory, S, 'derive(float)').ts, 'direct derive$float (through the dispatcher: branch 1 may take it before branch 2)');
  assert.deepEqual(audit.defects.filter((d) => d.kind === 'shadowed'), []);
  const at = (line) => `sh3djs/src/core/model/Styled.ts:${line}`;
  // this.derive(2): a plain number may be a Kind, so the call is unverified, no longer a defect; this.derive(Styled.Kind.LEFT) is matched
  assert.deepEqual(audit.defects.filter((d) => d.at && d.at.startsWith('sh3djs/src/core/model/Styled.ts')), []);
  assert.deepEqual(audit.unverified.filter((u) => u.at.startsWith('sh3djs/src/core/model/Styled.ts')).map((u) => u.at), [at(48)]);
  assert.equal(memberOf(audit.inventory, S, `derive(${S}.Kind)`).calls, 1);
});

test('auditTypeScript matches a typed call in a page .ts file like a core call, and a page .ts file is live (P1-T2)', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const page = { path: 'sh3djs/src/PageTool.ts', text: 'function page(base: Base): void {\n  new Base("x");\n  new Base(1);\n  base.move(1, 2);\n}\n' };
  const audit = auditTypeScript({ inventory, ts: [...TS_FILES, page], js: [], shipped: new Set([page.path]) });
  const pageDefects = audit.defects.filter((d) => d.kind === 'call' && d.at.startsWith(page.path));
  assert.deepEqual(pageDefects.map((d) => [d.at, d.live]), [[`${page.path}:3`, undefined]]);
  assert.equal(audit.unverified.some((u) => u.at.startsWith(page.path)), false);
  assert.ok(memberOf(audit.inventory, 'com.eteks.sweethome3d.model.Base', 'Base(java.lang.String)').calls >= 3);
});

test('auditTypeScript marks the calls of a JS file the build does not ship, and keeps the tests already listed', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const js = [{ path: 'sh3djs/src/Viewer.js', text: 'function viewer() {\n  new Base(1);\n}\n' },
    { path: 'sh3djs/src/App.js', text: 'function app() {\n  new Base(2);\n}\n' }];
  const tests = new Map([['com.eteks.sweethome3d.model.Base#Base(java.lang.String)', ['tests/unit/core/model/Base.test.mjs']]]);
  const audit = auditTypeScript({ inventory, ts: TS_FILES, js, shipped: new Set(['sh3djs/src/App.js']), keepTests: tests });
  const jsDefects = audit.defects.filter((d) => d.kind === 'call' && !d.at.startsWith('sh3djs/src/core/'));
  assert.deepEqual(jsDefects.map((d) => [d.at, d.live]), [['sh3djs/src/App.js:2', undefined], ['sh3djs/src/Viewer.js:2', false]]);
  assert.deepEqual(memberOf(audit.inventory, 'com.eteks.sweethome3d.model.Base', 'Base(java.lang.String)').tests,
    ['tests/unit/core/model/Base.test.mjs']);
});

test('auditTypeScript decides a clause per kind of a union argument, even when the combinations are too many to try', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const params = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  const test7 = params.map((p) => `((typeof ${p} === 'string') || ${p} === null)`).join(' && ');
  const many = `class Many {
    public constructor(${params.map((p) => `${p}?: any`).join(', ')}) {
        if (${test7}) {
            let __args = arguments;
            new Many(${params.map((_, i) => `__args[${i}]`).join(', ')});
        } else throw new Error('invalid overload');
    }
}
`;
  const audit = auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Many.ts', text: many }], js: [] });
  // each argument is string | null in that branch: 2^7 combinations, each clause still holds for both kinds
  assert.deepEqual(audit.unverified.filter((u) => u.at.startsWith('sh3djs/src/core/model/Many.ts')), []);
  assert.deepEqual(audit.defects.filter((d) => d.at && d.at.startsWith('sh3djs/src/core/model/Many.ts')), []);
});

test('auditTypeScript runs each inherited shape through a subclass that declares the name again', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  // Sub's shared(String) as a plain method, without the dispatcher that hands shared(int) to super: shared(int), inherited
  // from Base, can no longer be called on a Sub
  const plain = TS_SUB.replace(/    public shared\(s\?: any\) \{[\s\S]*?invalid overload'\);\n    \}\n/, '    public shared(s: string) {\n    }\n');
  assert.notEqual(plain, TS_SUB);
  const audit = auditTypeScript({ inventory, ts: TS_FILES.map((f) => (f.path.endsWith('Sub.ts') ? { ...f, text: plain } : f)), js: [] });
  assert.deepEqual(audit.defects.filter((d) => d.kind === 'inherited-unreachable').map((d) => d.member),
    ['com.eteks.sweethome3d.model.Sub#shared(int)']);
  // with the dispatcher (the fixture as JSweet wrote it), shared(int) goes to super
  const whole = auditTypeScript({ inventory, ts: TS_FILES, js: [] });
  assert.deepEqual(whole.defects.filter((d) => d.kind === 'inherited-unreachable'), []);
});

test('auditTypeScript takes a subclass method of the types its superclass binds as the override of the inherited one (a bridge)', () => {
  // Base<T>.bound(T) is overridden by Sub's bound(String), Sub extending Base<String>, and through Mid<U> extends Base<U> by Leaf's
  // bound(String), Leaf extending Mid<String>: javac's bridge bound(Object) casts its argument and calls the override (JLS
  // 15.12.4.5), so the inherited shape bound(java.lang.Object) never runs Base's body on them, and a plain method in the subclass loses
  // nothing. Sub's other(Integer) only overloads Base<T>.other(T): other(java.lang.Object) stays a shape of its own, which Sub's plain
  // method no longer runs
  const base = BASE.replace('  public void shared(int a) {\n  }\n',
    '  public void shared(int a) {\n  }\n\n  public void bound(T value) {\n  }\n\n  public void other(T value) {\n  }\n');
  const sub = SUB.replace('  public void shared(String s) {\n  }\n',
    '  public void shared(String s) {\n  }\n\n  public void bound(String value) {\n  }\n\n  public void other(Integer value) {\n  }\n');
  assert.notEqual(base, BASE);
  assert.notEqual(sub, SUB);
  const mid = 'package com.eteks.sweethome3d.model;\n\npublic class Mid<U> extends Base<U> {\n  public Mid() {\n    super("mid");\n  }\n}\n';
  const leaf = 'package com.eteks.sweethome3d.model;\n\npublic class Leaf extends Mid<String> {\n  public Leaf() {\n  }\n\n'
    + '  public void bound(String value) {\n  }\n}\n';
  const java = JAVA.map((f) => (f.path.endsWith('/Base.java') ? { ...f, text: base } : f.path.endsWith('/Sub.java') ? { ...f, text: sub } : f))
    .concat([{ path: MODEL + 'Mid.java', text: mid }, { path: MODEL + 'Leaf.java', text: leaf }]);
  const inventory = buildInventory({ java, adapters: ADAPTERS });
  const tsBase = TS_BASE.replace('    public shared(a: number) {\n    }\n',
    '    public shared(a: number) {\n    }\n\n    public bound(value: any) {\n    }\n\n    public other(value: any) {\n    }\n');
  const tsSub = TS_SUB.replace('    public kind(kind: number, property: string) {\n    }\n',
    '    public kind(kind: number, property: string) {\n    }\n\n    public bound(value: string) {\n    }\n\n    public other(value: number) {\n    }\n');
  assert.notEqual(tsBase, TS_BASE);
  assert.notEqual(tsSub, TS_SUB);
  const ts = TS_FILES.map((f) => (f.path.endsWith('/Base.ts') ? { ...f, text: tsBase } : f.path.endsWith('/Sub.ts') ? { ...f, text: tsSub } : f))
    .concat([
      { path: 'sh3djs/src/core/model/Mid.ts', text: 'class Mid extends Base {\n    public constructor() {\n        super("mid");\n    }\n}\n' },
      { path: 'sh3djs/src/core/model/Leaf.ts', text: 'class Leaf extends Mid {\n    public constructor() {\n        super();\n    }\n\n'
        + '    public bound(value: string) {\n    }\n}\n' },
    ]);
  const audit = auditTypeScript({ inventory, ts, js: [] });
  assert.deepEqual(audit.defects.filter((d) => d.kind === 'inherited-unreachable').map((d) => d.member),
    ['com.eteks.sweethome3d.model.Sub#other(java.lang.Object) (inherited from model.Base)']);
});

// ---- review fixes: string-dispatched actions, stable call-site keys, union receivers, superclasses ----

test('auditTypeScript checks the actions HomePane creates with a method name, as calls of that method on the controller', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const js = `function Pane() {}
Pane.prototype.createAction = function(actionType, preferences, controller, method) {};
Pane.prototype.createToggleAction = function(actionType, selected, group, preferences, controller, method) {};
/** @param {Sub} sub */
Pane.prototype.createActions = function(sub) {
  this.createAction("A", null, sub, "shared", "x");
  this.createAction("B", null, sub, "shared", true);
  this.createToggleAction("C", false, null, null, sub, "shared", 3);
  this.createAction("D", null, sub, "noSuchMethod");
};
`;
  const audit = auditTypeScript({ inventory, ts: TS_FILES, js: [{ path: 'sh3djs/src/Pane.js', text: js }] });
  const paneDefects = audit.defects.filter((d) => d.at && d.at.startsWith('sh3djs/src/Pane.js'));
  // "shared" with true: no branch of Sub's dispatcher; "noSuchMethod": the controller has no such method (the action throws)
  assert.deepEqual(paneDefects.map((d) => d.at), ['sh3djs/src/Pane.js:7', 'sh3djs/src/Pane.js:9']);
  assert.match(paneDefects[1].detail, /no method noSuchMethod/);
  assert.equal(audit.calls.byName, 4);
  // "shared" with "x" reaches Sub.shared(String), with 3 Base.shared(int) through Sub's super branch
  assert.equal(memberOf(audit.inventory, 'com.eteks.sweethome3d.model.Sub', 'shared(java.lang.String)').calls, 2);
  assert.equal(memberOf(audit.inventory, 'com.eteks.sweethome3d.model.Base', 'shared(int)').calls, 2);
});

test('auditTypeScript gives each call site a key without its line: file, enclosing function, call text, occurrence', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const calls = `class Calls2 {
    public run(anything: any) {
        new Base(1);
        new Base( 1 );
        new Base(anything);
    }
}
`;
  const sites = (text) => {
    const audit = auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Calls2.ts', text }], js: [] });
    return [...audit.defects, ...audit.unverified].filter((d) => d.site && d.site.file === 'sh3djs/src/core/model/Calls2.ts').map((d) => d.site);
  };
  const before = sites(calls);
  assert.deepEqual(before, [
    { file: 'sh3djs/src/core/model/Calls2.ts', function: 'Calls2.run', call: 'new Base(1)', occurrence: 1 },
    { file: 'sh3djs/src/core/model/Calls2.ts', function: 'Calls2.run', call: 'new Base( 1 )'.replace(/\s+/g, ' ').replace('( 1 )', '(1)'), occurrence: 2 },
    { file: 'sh3djs/src/core/model/Calls2.ts', function: 'Calls2.run', call: 'new Base(anything)', occurrence: 1 },
  ]);
  // lines added above leave every key as it was
  assert.deepEqual(sites('// a comment\n\n' + calls), before);
});

test('auditTypeScript dispatches a call on a receiver of a union type against each class of the union', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const text = `function unions(x: Base | Sub) {
    x.shared(5);
    x.shared("s");
    x.shared(true);
}
`;
  const audit = auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Unions.ts', text }], js: [] });
  const at = (line) => `sh3djs/src/core/model/Unions.ts:${line}`;
  // 5: Base.shared(a: number) and Sub's dispatcher both take it; "s": Sub's does, Base's plain shared(number) does not;
  // true: neither
  assert.deepEqual(audit.unverified.filter((u) => u.at.includes('Unions.ts')).map((u) => u.at), [at(3)]);
  assert.deepEqual(audit.defects.filter((d) => d.at && d.at.includes('Unions.ts')).map((d) => d.at), [at(4)]);
});

test('auditTypeScript dispatches a union argument kind by kind: one kind a branch takes and one no branch takes is unverified, naming the kind that fails', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const text = `function mixed(s: Sub, both: string | boolean, ok: string | number, none: boolean | undefined) {
    s.shared(both);
    s.shared(ok);
    s.shared(none);
}
`;
  const audit = auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Mixed.ts', text }], js: [] });
  const at = (line) => `sh3djs/src/core/model/Mixed.ts:${line}`;
  // string | boolean: Sub's branch 1 takes the string, no branch the boolean (the union wrapper of dispatch, whose `unplaced`
  // flag only dispatchShapesOf's slots read, and those take Java-typed arguments, never a union: placeShape's test holds that
  // half); string | number: each kind has a branch, so the call is matched; boolean | undefined: no kind has one, a defect
  const unverified = audit.unverified.filter((u) => u.at.includes('Mixed.ts'));
  assert.deepEqual(unverified.map((u) => u.at), [at(2)]);
  assert.match(unverified[0].detail, /^for one of the kinds the argument may have: /);
  assert.deepEqual(audit.defects.filter((d) => d.at && d.at.includes('Mixed.ts')).map((d) => d.at), [at(4)]);
});

test('auditTypeScript compares each class\'s Java superclass with its TS one', () => {
  const lostJava = `package com.eteks.sweethome3d.model;

public class Lost extends Base {
  public Lost() {
    super("lost");
  }
}
`;
  const lostTs = `class Lost {
    public constructor() {
    }
}
`;
  const inventory = buildInventory({ java: [...JAVA, { path: MODEL + 'Lost.java', text: lostJava }], adapters: ADAPTERS });
  const audit = auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Lost.ts', text: lostTs }], js: [] });
  assert.deepEqual(audit.hierarchy.map((h) => [h.class, h.java, h.ts]), [
    ['com.eteks.sweethome3d.model.Lost', 'com.eteks.sweethome3d.model.Base', null],
  ]);
  assert.deepEqual(audit.defects.filter((d) => d.kind === 'superclass-lost').map((d) => d.member), ['com.eteks.sweethome3d.model.Lost']);
});

test('TS_NAMES maps each library type\'s Java name to its TS name, and the two call sites read it', () => {
  assert.equal(TS_NAMES['java.math.BigDecimal'], 'BigDecimal');
  assert.equal(TS_NAMES['javax.swing.undo.AbstractUndoableEdit'], 'AbstractUndoableEdit');
  assert.equal(tsNameOf('java.math.BigDecimal'), 'BigDecimal');
  assert.equal(tsNameOf('java.math.BigDecimal', { 'java.math.BigDecimal': 'Other' }), 'Other');
  assert.equal(tsNameOf('com.eteks.Unlisted'), 'com.eteks.Unlisted');
  assert.equal(tsNameOf('toString'), 'toString');
  assert.equal(javaNameOf('BigDecimal', { 'java.math.BigDecimal': 'BigDecimal' }), 'java.math.BigDecimal');
  assert.equal(javaNameOf('Unlisted', {}), 'Unlisted');
  // call site 1: the TS superclass a Java `extends javax.swing.undo.AbstractUndoableEdit` is expected to have
  const java = `package com.eteks.sweethome3d.model;

import javax.swing.undo.AbstractUndoableEdit;

public class Edit extends AbstractUndoableEdit {
  public Edit() {
  }
}
`;
  const text = `class Edit extends AbstractUndoableEdit {
    public constructor() {
        super();
    }
}
`;
  const inventory = buildInventory({ java: [...JAVA, { path: MODEL + 'Edit.java', text: java }], adapters: ADAPTERS });
  const run = (tsNames) => auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Edit.ts', text }], js: [], tsNames })
    .hierarchy.filter((h) => h.class === 'com.eteks.sweethome3d.model.Edit').map((h) => [h.java, h.ts]);
  assert.deepEqual(run({ 'javax.swing.undo.AbstractUndoableEdit': 'AbstractUndoableEdit' }), []);
  assert.deepEqual(run({ 'javax.swing.undo.AbstractUndoableEdit': 'javax.swing.undo.AbstractUndoableEdit' }), [['javax.swing.undo.AbstractUndoableEdit', 'AbstractUndoableEdit']]);
  assert.deepEqual(run(TS_NAMES), []);
});

test('TS_NAMES, call site 2: an overload that declares a library class by its TS name takes the Java shape that names the Java class', () => {
  // GeomPath2D is the TS name of java.awt.geom.Path2D here: only the table says so
  const java = `package com.eteks.sweethome3d.model;

public class Shaper {
  public Shaper() {
  }

  public void add(java.awt.geom.Path2D path) {
  }

  public void add(String name) {
  }
}
`;
  const text = `class Shaper {
    public constructor() {
    }

    public add(path: GeomPath2D): void;
    public add(name: string): void;
    public add(arg: any): void {
        if (arg instanceof GeomPath2D) {
            return;
        } else {
            return;
        }
    }
}
`;
  const inventory = buildInventory({ java: [{ path: MODEL + 'Shaper.java', text: java }], adapters: ADAPTERS });
  const run = (tsNames) => auditTypeScript({ inventory, ts: [{ path: 'sh3djs/src/core/model/Shaper.ts', text },
    { path: 'sh3djs/src/core/model/GeomPath2D.d.ts', text: 'declare class GeomPath2D { x: number; }\n' }], js: [], tsNames });
  const shaper = (a) => a.inventory.classes.find((c) => c.java.endsWith(".Shaper")).members.map((m) => [m.id, m.ts]);
  const renamed = run({ 'java.awt.geom.Path2D': 'GeomPath2D' });
  assert.deepEqual(shaper(renamed), [['Shaper()', 'method'], ['add(java.awt.geom.Path2D)', 'overload 1'], ['add(java.lang.String)', 'overload 2']]);
  assert.deepEqual(renamed.defects, []);
  // the table that still says the TS name is the Java one: GeomPath2D is a class the Java shape does not take
  const unmapped = run({ 'java.awt.geom.Path2D': 'java.awt.geom.Path2D' });
  assert.equal(shaper(unmapped)[1][1], 'missing');
  assert.deepEqual(unmapped.defects.map((d) => d.kind).sort(), ['kept-without-branch', 'overload-without-shape']);
});

test('auditTypeScript maps java.lang.IllegalArgumentException to the IllegalArgumentError bridge of src/bridges/Errors.ts', () => {
  // the core throws `new IllegalArgumentError(...)` (Errors.ts) where the Java throws java.lang.IllegalArgumentException
  const java = `package com.eteks.sweethome3d.model;

public class Homonym extends IllegalArgumentException {
  public Homonym(String s) {
    super(s);
  }
}
`;
  const kept = `class Homonym extends IllegalArgumentError {
    public constructor(s?: any) {
        if (((typeof s === 'string') || s === null)) {
            super(s);
        } else throw new Error('invalid overload');
    }
}
`;
  const lost = `class Homonym {
    public constructor(s?: any) {
        if (((typeof s === 'string') || s === null)) {
        } else throw new Error('invalid overload');
    }
}
`;
  const inventory = buildInventory({ java: [...JAVA, { path: MODEL + 'Homonym.java', text: java }], adapters: ADAPTERS });
  const run = (text) => auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Homonym.ts', text }], js: [] });
  const fine = run(kept);
  assert.deepEqual(fine.hierarchy.filter((h) => h.class === 'com.eteks.sweethome3d.model.Homonym'), []);
  assert.deepEqual(fine.defects.filter((d) => d.member === 'com.eteks.sweethome3d.model.Homonym'), []);
  const broken = run(lost);
  assert.deepEqual(broken.hierarchy.filter((h) => h.class === 'com.eteks.sweethome3d.model.Homonym').map((h) => [h.java, h.ts]),
    [['java.lang.IllegalArgumentException', null]]);
  assert.deepEqual(broken.defects.filter((d) => d.kind === 'superclass-lost').map((d) => d.member), ['com.eteks.sweethome3d.model.Homonym']);
});

test('auditTypeScript tells `=== null` from `== null` on a class\'s __interfaces (undefined when it implements nothing)', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const text = `class Strict {
    public constructor(x?: any) {
        if ((x != null && x.constructor["__interfaces"] === null)) {
        } else throw new Error('invalid overload');
    }
}
class Loose {
    public constructor(x?: any) {
        if ((x != null && x.constructor["__interfaces"] == null)) {
        } else throw new Error('invalid overload');
    }
}
function odd() {
    new Strict(5);
    new Loose(5);
}
`;
  const audit = auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Odd.ts', text }], js: [] });
  // a number's constructor has no __interfaces: undefined, so the strict test fails and the loose one holds
  assert.deepEqual(audit.defects.filter((d) => d.at && d.at.includes('Odd.ts')).map((d) => d.at), ['sh3djs/src/core/model/Odd.ts:14']);
  assert.deepEqual(audit.unverified.filter((u) => u.at.includes('Odd.ts')), []);
});

test('auditTypeScript reads the inline `public static readonly __interfaces` list of a class (Base implements Selectable, Sub inherits the list)', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const text = `class Loose {
    public constructor(x?: any) {
        if ((x != null && x.constructor["__interfaces"] == null)) {
        } else throw new Error('invalid overload');
    }
}
function odd(base: Base, sub: Sub) {
    new Loose(base);
    new Loose(sub);
}
`;
  const audit = auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Odd.ts', text }], js: [] });
  // Base lists Selectable and Sub inherits the list: neither has an undefined `__interfaces`, so `== null` fails for both
  assert.deepEqual(audit.defects.filter((d) => d.at && d.at.includes('Odd.ts')).map((d) => d.at),
    ['sh3djs/src/core/model/Odd.ts:8', 'sh3djs/src/core/model/Odd.ts:9']);
});

test('auditTypeScript checks a call written with a string subscript, receiver[\'method\'](...)', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const js = `/** @param {Sub} sub */
function subscripts(sub) {
  sub['shared']("x");
  sub['shared'](true);
}
`;
  const audit = auditTypeScript({ inventory, ts: TS_FILES, js: [{ path: 'sh3djs/src/Subscripts.js', text: js }] });
  assert.deepEqual(audit.defects.filter((d) => d.at && d.at.startsWith('sh3djs/src/Subscripts.js')).map((d) => d.at), ['sh3djs/src/Subscripts.js:4']);
});

test('auditTypeScript keeps the allowlist of the entries awaiting their tests (awaiting: true), only on a test slot', () => {
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const B = 'com.eteks.sweethome3d.model.Base';
  const keepAwaiting = new Set([`${B}#Base(java.lang.String)`, `${B}#Base(long)`]);
  const audit = auditTypeScript({ inventory, ts: TS_FILES, js: [], keepAwaiting });
  assert.equal(memberOf(audit.inventory, B, 'Base(java.lang.String)').awaiting, true);
  // Base(long) is exempt: no slot, so no flag (the record check would refuse it)
  assert.equal(memberOf(audit.inventory, B, 'Base(long)').awaiting, undefined);
});

// --- The record check (checkRecord): the gates on the committed inventory ---

const FILE = 'tests/unit/core/model/Base.test.mjs';
const ref = (test, file = FILE) => ({ file, test });
/** A small committed record: one class whose members cover each kind of wave-1 slot, one defect list, one unverified list. */
function record({ members = null, defects = [], unverified = [], awaitingCount = undefined } = {}) {
  return {
    summary: awaitingCount === undefined ? {} : { awaiting: awaitingCount },
    defects,
    unverified,
    classes: [{
      java: 'com.eteks.sweethome3d.model.Base',
      adapter: 'kept',
      members: members || [
        { id: 'Base(java.lang.String)', scope: 'wave1', tests: [ref('the name is kept')] },
        { id: 'Base(int)', scope: 'wave1', tests: [], awaiting: true },
        { id: 'Base(long)', scope: 'wave1', exempt: 'erased(deprecated), no call reaches it' },
        { id: 'getName()', scope: 'later' },
      ],
    }],
  };
}
const NAMES = new Map([[FILE, new Set(['the name is kept', 'the size is kept'])]]);
const UNVERIFIED = { file: 'sh3djs/src/App.js', function: 'app', call: 'new Base(x)', occurrence: 1, detail: 'only branch 1 may take it' };

test('checkRecord passes a record whose wave-1 entries are tested, exempt or awaiting, with no live defect and every unverified call resolved', () => {
  const ok = record({ unverified: [{ ...UNVERIFIED, resolved: 'x is a string (App.js:3)' }] });
  assert.deepEqual(checkRecord(ok, { testNames: NAMES, allowlists: [] }),
    { errors: [], notes: [], totals: { testSlots: 2, tested: 1, awaiting: 1, exempt: 1 } });
});

test('checkRecord fails a wave-1 entry with neither a test reference nor an exemption, unless it is on the allowlist', () => {
  const r = record();
  r.classes[0].members[1].awaiting = undefined;
  delete r.classes[0].members[1].awaiting;
  assert.deepEqual(checkRecord(r, { testNames: NAMES }).errors,
    ['com.eteks.sweethome3d.model.Base#Base(int): wave 1 needs a test reference or an exemption, and it is not on the allowlist']);
});

test('checkRecord fails a wave-1 entry of a kept class that has no "tests" and no "exempt" at all (a removed field)', () => {
  const r = record();
  delete r.classes[0].members[0].tests;
  assert.deepEqual(checkRecord(r, { testNames: NAMES }).errors,
    ['com.eteks.sweethome3d.model.Base#Base(java.lang.String): wave 1 has neither a "tests" array nor an "exempt" reason']);
  // a later member needs neither, and a member of an erased class is not asked for tests
  const ok = record();
  ok.classes.push({ java: 'com.eteks.sweethome3d.model.Gone', adapter: 'erased(type erased)', members: [{ id: 'Gone()', scope: 'wave1' }] });
  assert.deepEqual(checkRecord(ok, { testNames: NAMES }).errors, []);
});

test('checkRecord recounts the totals from the members, whatever the stored summary says', () => {
  const r = record({ awaitingCount: 99 });
  r.summary = { tested: 99, testSlots: 99, awaiting: 99, exempt: 99 };
  assert.deepEqual(checkRecord(r, { testNames: NAMES }).totals, { testSlots: 2, tested: 1, awaiting: 1, exempt: 1 });
});

test('checkRecord fails a reference to a test the run did not pass, to a file that ran nothing, or that is not {file, test}', () => {
  const members = [
    { id: 'Base(java.lang.String)', scope: 'wave1', tests: [ref('the name is kept'), ref('a renamed test')] },
    { id: 'Base(int)', scope: 'wave1', tests: [ref('the size is kept', 'tests/unit/core/model/Gone.test.mjs')] },
    { id: 'Base(float)', scope: 'wave1', tests: [FILE] },
    { id: 'Base(double)', scope: 'wave1', tests: [{ file: FILE, test: 'the size is kept', line: 3 }] },
  ];
  assert.deepEqual(checkRecord(record({ members }), { testNames: NAMES }).errors, [
    `com.eteks.sweethome3d.model.Base#Base(java.lang.String): ${FILE} has no passing test named "a renamed test"`,
    'com.eteks.sweethome3d.model.Base#Base(int): tests/unit/core/model/Gone.test.mjs ran no test (missing file, or not under tests/unit/**/*.test.mjs)',
    `com.eteks.sweethome3d.model.Base#Base(float): a test reference must be {"file": "tests/unit/...", "test": "<exact title>"}, found "${FILE}"`,
    `com.eteks.sweethome3d.model.Base#Base(double): a test reference must be {"file": "tests/unit/...", "test": "<exact title>"}, found {"file":"${FILE}","test":"the size is kept","line":3}`,
  ]);
  // without the names of a run, only the form is checked
  assert.equal(checkRecord(record({ members }), { testNames: null }).errors.length, 2);
});

test('checkRecord fails an allowlisted entry that has a test, an exempt or later entry on the allowlist, and a flag that is not true', () => {
  const members = [
    { id: 'Base(java.lang.String)', scope: 'wave1', tests: [ref('the name is kept')], awaiting: true },
    { id: 'Base(long)', scope: 'wave1', exempt: 'erased(deprecated), no call reaches it', awaiting: true },
    { id: 'getName()', scope: 'later', awaiting: true },
    { id: 'Base(int)', scope: 'wave1', tests: [], awaiting: 'yes' },
  ];
  assert.deepEqual(checkRecord(record({ members }), { testNames: NAMES }).errors, [
    'com.eteks.sweethome3d.model.Base#Base(java.lang.String): has a test now, take it off the allowlist (remove "awaiting")',
    'com.eteks.sweethome3d.model.Base#Base(long): on the allowlist ("awaiting") but it needs no test (exempt)',
    'com.eteks.sweethome3d.model.Base#getName(): on the allowlist ("awaiting") but it needs no test (scope later)',
    'com.eteks.sweethome3d.model.Base#Base(int): "awaiting" must be true or absent',
    'com.eteks.sweethome3d.model.Base#Base(int): wave 1 needs a test reference or an exemption, and it is not on the allowlist',
  ]);
});

test('checkRecord fails an allowlist entry missing from any committed allowlist, and notes when there is no history', () => {
  const grown = record({ members: [
    { id: 'Base(java.lang.String)', scope: 'wave1', tests: [], awaiting: true },
    { id: 'Base(int)', scope: 'wave1', tests: [], awaiting: true },
  ] });
  const S = 'com.eteks.sweethome3d.model.Base#Base(java.lang.String)';
  const I = 'com.eteks.sweethome3d.model.Base#Base(int)';
  // newest first, as git log lists them: the growth is already committed at the newest version, the oldest did not have it
  const allowlists = [{ rev: 'c3c3c3c', awaiting: new Set([S, I]) }, { rev: 'b2b2b2b', awaiting: new Set([S, I]) },
    { rev: 'a1a1a1a', awaiting: new Set([I]) }];
  assert.deepEqual(checkRecord(grown, { testNames: NAMES, allowlists }).errors,
    [`${S}: added to the allowlist ("awaiting"), which may only shrink: it is not on the allowlist of a1a1a1a; write its test instead`]);
  // a shrinking allowlist passes
  assert.deepEqual(checkRecord(record(), { testNames: NAMES, allowlists }).errors, []);
  // no history (the copy of bin/check-build): nothing to compare, said in a note
  const noHistory = checkRecord(grown, { testNames: NAMES, allowlists: null });
  assert.deepEqual({ errors: noHistory.errors, notes: noHistory.notes },
    { errors: [], notes: ['no git history here: the check that the allowlist only shrinks is skipped (bin/check-build runs it with --git)'] });
});

test('readAllowlistHistory reads the allowlist of every committed version of the inventory since the given commit', () => {
  const dir = mkdtempSync(join(tmpdir(), 'allowlist-history-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: dir, encoding: 'utf8' }).trim();
  const S = 'com.eteks.sweethome3d.model.Base#Base(java.lang.String)';
  const I = 'com.eteks.sweethome3d.model.Base#Base(int)';
  const withAwaiting = (ids) => JSON.stringify(record({ awaitingCount: ids.length, members: [
    { id: 'Base(java.lang.String)', scope: 'wave1', tests: ids.includes(S) ? [] : [ref('the name is kept')], ...(ids.includes(S) ? { awaiting: true } : {}) },
    { id: 'Base(int)', scope: 'wave1', tests: [], awaiting: true },
  ] }));
  try {
    git('init', '-q');
    mkdirSync(join(dir, 'tests/unit/core'), { recursive: true });
    const path = 'tests/unit/core/java-signatures.json';
    writeFileSync(join(dir, path), '{"before": "the allowlist"}');
    git('add', '.'); git('commit', '-q', '-m', 'before');
    writeFileSync(join(dir, path), withAwaiting([I]));
    git('add', '.'); git('commit', '-q', '-m', 'introduces the allowlist');
    const since = git('rev-parse', 'HEAD');
    // the growth, committed at HEAD~1; HEAD changes another file
    writeFileSync(join(dir, path), withAwaiting([S, I]));
    git('add', '.'); git('commit', '-q', '-m', 'grows it');
    writeFileSync(join(dir, 'other.txt'), 'x');
    git('add', '.'); git('commit', '-q', '-m', 'another file');
    const history = readAllowlistHistory(dir, since, path);
    assert.deepEqual(history.map((h) => [h.rev.length, [...h.awaiting].sort()]), [[40, [I, S].sort()], [40, [I]]]);
    assert.equal(history[1].rev, since);
    // the check on the working tree, unchanged since the growth, still fails
    const current = JSON.parse(readFileSync(join(dir, path), 'utf8'));
    assert.deepEqual(checkRecord(current, { testNames: NAMES, allowlists: history }).errors,
      [`${S}: added to the allowlist ("awaiting"), which may only shrink: it is not on the allowlist of ${since.slice(0, 12)}; write its test instead`]);
    // an unknown starting commit is an error, not a skipped check
    assert.throws(() => readAllowlistHistory(dir, '0123456789abcdef0123456789abcdef01234567', path), /allowlist history/);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('checkRecord fails on a live defect, not on one in a file the build does not ship', () => {
  const defects = [
    { kind: 'call', file: 'sh3djs/src/viewHome.js', function: 'v', call: 'new Base(1,2,3)', occurrence: 1, detail: 'no branch', live: false },
    { kind: 'body-lost', member: 'com.eteks.sweethome3d.model.Base#Base(int)', detail: 'the TS branch 2 only reads its arguments' },
  ];
  assert.deepEqual(checkRecord(record({ defects }), { testNames: NAMES }).errors,
    ['live defect: body-lost com.eteks.sweethome3d.model.Base#Base(int): the TS branch 2 only reads its arguments']);
});

test('checkRecord fails a live unverified call that is not classified, or whose reason is empty, and checks its test references', () => {
  const unverified = [
    UNVERIFIED,
    { ...UNVERIFIED, occurrence: 2, resolved: ' ' },
    { ...UNVERIFIED, occurrence: 3, resolved: 'covered by a test', tests: [ref('a missing test')] },
    { ...UNVERIFIED, file: 'sh3djs/src/viewHome.js', live: false },
  ];
  assert.deepEqual(checkRecord(record({ unverified }), { testNames: NAMES }).errors, [
    'unverified call not classified: sh3djs/src/App.js (in app) new Base(x): only branch 1 may take it; read the call and add "resolved": "<why it reaches the right shape>"',
    'unverified call sh3djs/src/App.js (in app) new Base(x) (occurrence 2): "resolved" must be a non-empty reason',
    `unverified call sh3djs/src/App.js (in app) new Base(x) (occurrence 3): ${FILE} has no passing test named "a missing test"`,
  ]);
});

test('editsOf collects the hand-edited fields --write keeps: tests and awaiting of the members, resolved and tests of the unverified calls', () => {
  const r = record({ unverified: [{ ...UNVERIFIED, resolved: 'a reason', tests: [ref('the name is kept')] }, { ...UNVERIFIED, occurrence: 2 }] });
  const { keepTests, keepAwaiting, keepResolved } = editsOf(r);
  assert.deepEqual([...keepTests.keys()], ['com.eteks.sweethome3d.model.Base#Base(java.lang.String)', 'com.eteks.sweethome3d.model.Base#Base(int)']);
  assert.deepEqual([...keepAwaiting], ['com.eteks.sweethome3d.model.Base#Base(int)']);
  assert.deepEqual([...keepResolved], [[siteKey(UNVERIFIED), { resolved: 'a reason', tests: [ref('the name is kept')] }]]);
  const empty = editsOf(null);
  assert.deepEqual([empty.keepTests.size, empty.keepAwaiting.size, empty.keepResolved.size], [0, 0, 0]);
});

test('readTestNames reads the passed titles per file and the digests of the test files the reporter wrote, and refuses another shape', () => {
  const dir = mkdtempSync(join(tmpdir(), 'test-names-'));
  try {
    const path = join(dir, 'names.json');
    writeFileSync(path, JSON.stringify({ testFiles: { [FILE]: 'ab' }, passed: { [FILE]: ['b', 'a'] } }));
    assert.deepEqual(readTestNames(path), { passed: new Map([[FILE, new Set(['b', 'a'])]]), testFiles: new Map([[FILE, 'ab']]) });
    writeFileSync(path, JSON.stringify({ [FILE]: ['b', 'a'] }));
    assert.throws(() => readTestNames(path), /not \{testFiles, passed\}/);
    writeFileSync(path, JSON.stringify({ testFiles: {}, passed: { [FILE]: [1] } }));
    assert.throws(() => readTestNames(path), /is not a list of titles/);
    writeFileSync(path, JSON.stringify({ testFiles: { [FILE]: 1 }, passed: {} }));
    assert.throws(() => readTestNames(path), /is not a digest/);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('staleTestNames refuses the names of a run whose test files differ from the tree (changed, added or removed since)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'test-files-'));
  try {
    mkdirSync(join(dir, 'tests/unit/core'), { recursive: true });
    writeFileSync(join(dir, 'tests/unit/core/A.test.mjs'), "test('a', () => {});\n");
    writeFileSync(join(dir, 'tests/unit/helper.mjs'), 'export const x = 1;\n');
    const digests = testFileDigests(dir);
    assert.deepEqual([...digests.keys()], ['tests/unit/core/A.test.mjs', 'tests/unit/helper.mjs']);
    assert.deepEqual(staleTestNames(digests, dir), []);
    writeFileSync(join(dir, 'tests/unit/core/A.test.mjs'), "test('renamed', () => {});\n");
    writeFileSync(join(dir, 'tests/unit/core/B.test.mjs'), "test('b', () => {});\n");
    rmSync(join(dir, 'tests/unit/helper.mjs'));
    assert.deepEqual(staleTestNames(digests, dir), [
      'tests/unit/core/A.test.mjs changed since the run',
      'tests/unit/core/B.test.mjs is not in the run',
      'tests/unit/helper.mjs was in the run and is gone',
    ]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('auditTypeScript marks a declared-only interface shape that no class implements exempt, and one a class method of enough parameters implements is not', () => {
  const DRAWER = `package com.eteks.sweethome3d.model;

public interface Drawer {
  public abstract void draw(int a);
  public abstract void draw(int a, int b);
}
`;
  const TS_DRAWER = `interface Drawer {
    draw(a?: any, b?: any): any;
}
`;
  const PEN = `class Pen implements Drawer {
    public draw(a: any) {
    }
}
`;
  const inventory = buildInventory({ java: [...JAVA, { path: MODEL + 'Drawer.java', text: DRAWER }], adapters: ADAPTERS });
  const audit = auditTypeScript({
    inventory,
    ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Drawer.ts', text: TS_DRAWER }, { path: 'sh3djs/src/core/model/Pen.ts', text: PEN }],
    js: [],
  });
  const D = 'com.eteks.sweethome3d.model.Drawer';
  const called = memberOf(audit.inventory, D, 'draw(int)');
  assert.equal(called.ts, 'declared');
  assert.equal(called.exempt, undefined); // Pen.draw(a) implements it: it is tested
  assert.deepEqual(called.tests, []);
  const uncalled = memberOf(audit.inventory, D, 'draw(int,int)');
  assert.equal(uncalled.exempt, 'declared only, no class implements it'); // no draw takes two parameters
  assert.equal(uncalled.tests, undefined);
});

// ---- refactored overload families (stage 2 of docs/TESTING.md, "Refactoring a class: the three stages"): the three forms of
// docs/AUDIT.md, "Refactored overload families", and the @java tag ----

const FAMILY = `package com.eteks.sweethome3d.model;

public class Family {
  public Family(String name) {
    this(name, 1);
  }

  public Family(String name, float size) {
  }

  public void resize(float width) {
    resize(width, 0);
  }

  public void resize(float width, float depth) {
    resize(width, depth, 0);
  }

  public void resize(float width, float depth, float height) {
  }

  public void place(String name) {
  }

  public void place(Base base) {
  }

  public void place(float x, float y) {
  }

  public void derive(float size) {
  }

  public void derive(Kind kind) {
  }

  public void mark(String name) {
  }

  public void mark(float[] values) {
  }

  public enum Kind { LEFT, RIGHT }
}
`;
// Family as stage 2 leaves it: the constructors and resize telescoped into optional parameters (form 1; the constructor
// without @java tags, resize with them), place dispatched by hand behind overload signatures (form 2), derive split (form 3)
const TS_FAMILY = `class Family {
    public constructor(name: string, size: number = 1) {
    }

    /**
     * Resizes.
     * @java resize(float)
     * @java resize(float, float)
     * @java resize(float,float,float)
     */
    public resize(width: number, depth: number = 0, height: number = 0): void {
    }

    public place(name: string): void;
    public place(base: Base): void;
    public place(x: number, y: number): void;
    public place(arg: string | Base | number, y?: number): void {
        if (typeof arg === 'string') {
        } else if (arguments.length === 2) {
        } else {
        }
    }

    public mark(name: string): void;
    public mark(values: number[]): void;
    public mark(arg: string | number[]): void {
        if (Array.isArray(arg)) {
        } else {
        }
    }

    /** @java derive(com.eteks.sweethome3d.model.Family.Kind) */
    public derive(kind: Family.Kind): void {
    }

    /** @java derive(float) */
    public deriveWithSize(size: number): void {
    }

    public uses(base: Base, anything: any) {
        this.place(<any>base);
        this.place(anything);
        this.mark("m");
        this.mark([1]);
        this.resize(1);
        this.resize(1, 2);
        this.resize(1, 2, 3);
        this.place("a");
        this.place(base);
        this.place(1, 2);
        this.derive(Family.Kind.LEFT);
        this.deriveWithSize(2);
        new Family("x");
        new Family("x", 2);
    }
}

namespace Family {
    export enum Kind {
        LEFT, RIGHT
    }
}
`;
const JS_FAMILY = `/**
 * @param {Family} f
 * @param {Base} base
 */
function familyCalls(f, base, anything) {
  f.resize(1, 2, 3, 4);
  f.place("a");
  f.place(base);
  f.place(true);
  f.place(1, 2);
  f.place(1);
  f.place(anything);
  new Family("y");
  f.derive$float(2);
  anything.place$java_lang_String("a");
  anything.move$float(1);
  f.mark("m");
  f.derive(2);
}
`;
const F = 'com.eteks.sweethome3d.model.Family';
const familyAudit = (tsText = TS_FAMILY, jsText = JS_FAMILY, javaText = FAMILY) => {
  const inventory = buildInventory({ java: [...JAVA, { path: MODEL + 'Family.java', text: javaText }], adapters: ADAPTERS });
  return auditTypeScript({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Family.ts', text: tsText }],
    js: [{ path: 'sh3djs/src/Family.js', text: jsText }], shipped: new Set(['sh3djs/src/Family.js']) });
};
const jsAt = (line) => `sh3djs/src/Family.js:${line}`;
const familyDefects = (audit) => audit.defects.filter((d) => (d.at && (d.at.includes('Family.ts') || d.at.includes('Family.js'))) || (d.member && d.member.startsWith(F)));

test('auditTypeScript maps each shape of a telescoping family collapsed to optional parameters, and checks its calls by count', () => {
  const audit = familyAudit();
  // the constructor carries no @java tag: its required and optional parameters admit both Java arities (plain signature)
  for (const id of ['Family(java.lang.String)', 'Family(java.lang.String,float)']) {
    const e = memberOf(audit.inventory, F, id);
    assert.equal(e.ts, 'method', id);
    assert.deepEqual(e.tests, [], id);
  }
  // resize carries one @java tag per shape (spaces in the tag are not significant)
  for (const id of ['resize(float)', 'resize(float,float)', 'resize(float,float,float)']) {
    const e = memberOf(audit.inventory, F, id);
    assert.equal(e.ts, '@java resize', id);
    assert.deepEqual(e.tests, [], id);
    assert.equal(e.calls, 1, id);
  }
  assert.equal(memberOf(audit.inventory, F, 'Family(java.lang.String)').calls, 2);
  assert.equal(memberOf(audit.inventory, F, 'Family(java.lang.String,float)').calls, 1);
  assert.deepEqual(familyDefects(audit).filter((d) => d.kind === 'kept-without-branch'), []);
  // f.resize(1, 2, 3, 4): the plain signature takes 3 at most
  const resize = familyDefects(audit).filter((d) => d.kind === 'call' && d.at === jsAt(6));
  assert.equal(resize.length, 1);
  assert.match(resize[0].detail, /4 argument\(s\), the TS method takes 3/);
});

test('auditTypeScript maps each shape of an untagged telescoping method onto its plain signature, and matches calls of each arity', () => {
  // resize collapsed to optional parameters with no @java tag: each Java shape takes the plain signature (its arity lies between
  // the required and the declared count, and each declared type accepts a float), and each call reaches the shape of its arity
  const untagged = TS_FAMILY.replace(`    /**
     * Resizes.
     * @java resize(float)
     * @java resize(float, float)
     * @java resize(float,float,float)
     */
`, '    /** Resizes. */\n');
  assert.notEqual(untagged, TS_FAMILY);
  const audit = familyAudit(untagged);
  for (const id of ['resize(float)', 'resize(float,float)', 'resize(float,float,float)']) {
    const e = memberOf(audit.inventory, F, id);
    assert.equal(e.ts, 'method', id);
    assert.deepEqual(e.tests, [], id);
    assert.equal(e.calls, 1, id);
  }
  assert.deepEqual(familyDefects(audit).filter((d) => d.member && d.member.includes('#resize(')), []);
  assert.deepEqual(audit.diagnostics, []);
  // f.resize(1, 2, 3, 4) still takes more than the plain signature declares
  const four = familyDefects(audit).filter((d) => d.kind === 'call' && d.at === jsAt(6));
  assert.equal(four.length, 1);
  assert.match(four[0].detail, /4 argument\(s\), the TS method takes 3/);
});

test('auditTypeScript reports a function with overload signatures whose body holds no form-2 chain (form2-without-chain)', () => {
  // place keeps its three overload signatures, but its body does not start with an if / else if / else chain ending in a plain
  // else: nothing would check that the body runs each shape mapped onto them
  const chainless = TS_FAMILY.replace("        if (typeof arg === 'string') {\n        } else if (arguments.length === 2) {\n        } else {\n        }\n",
    '        this.mark("m");\n');
  assert.notEqual(chainless, TS_FAMILY);
  const found = familyDefects(familyAudit(chainless)).filter((d) => d.kind === 'form2-without-chain');
  assert.equal(found.length, 1);
  assert.match(found[0].at, /^sh3djs\/src\/core\/model\/Family\.ts:\d+$/);
  assert.equal(found[0].detail, 'place of model.Family has overload signatures, but its body does not start with an if / else if / else chain ending in a plain else: the Java shapes mapped onto them are not checked');
  // a statement before the chain, and a chain ending in a JSweet throw, are not form-2 chains either
  const late = TS_FAMILY.replace("        if (typeof arg === 'string') {\n        } else if (arguments.length === 2) {",
    "        this.mark(\"m\");\n        if (typeof arg === 'string') {\n        } else if (arguments.length === 2) {");
  assert.notEqual(late, TS_FAMILY);
  assert.equal(familyDefects(familyAudit(late)).filter((d) => d.kind === 'form2-without-chain').length, 1);
  const thrown = TS_FAMILY.replace("        } else if (arguments.length === 2) {\n        } else {\n        }\n",
    "        } else if (arguments.length === 2) {\n        } else throw new Error('invalid overload');\n");
  assert.notEqual(thrown, TS_FAMILY);
  assert.equal(familyDefects(familyAudit(thrown)).filter((d) => d.kind === 'form2-without-chain').length, 1);
  // the fixture as written: place and mark start with their chains
  assert.deepEqual(familyDefects(familyAudit()).filter((d) => d.kind === 'form2-without-chain'), []);
});

test('auditTypeScript maps a form-2 family onto its overload signatures, and checks calls by type (TS) and through the hand-written chain (JS)', () => {
  const audit = familyAudit();
  assert.equal(memberOf(audit.inventory, F, 'place(java.lang.String)').ts, 'overload 1');
  assert.equal(memberOf(audit.inventory, F, 'place(com.eteks.sweethome3d.model.Base)').ts, 'overload 2');
  assert.equal(memberOf(audit.inventory, F, 'place(float,float)').ts, 'overload 3');
  // each shape: the TS call (the checker's resolved signature) and the JS call (the chain, then the overloads of its branch);
  // this.place(<any>base) too: an argument typed any goes through the chain (the checker would pick overload 1, a string)
  for (const [id, n] of [['place(java.lang.String)', 2], ['place(com.eteks.sweethome3d.model.Base)', 3], ['place(float,float)', 2]]) {
    assert.equal(memberOf(audit.inventory, F, id).calls, n, id);
    assert.deepEqual(memberOf(audit.inventory, F, id).tests, [], id);
  }
  // mark's chain tests Array.isArray, which the evaluator cannot decide: the TS calls are matched through their resolved
  // signatures, the JS call f.mark("m") is unverified
  assert.equal(memberOf(audit.inventory, F, 'mark(java.lang.String)').ts, 'overload 1');
  assert.equal(memberOf(audit.inventory, F, 'mark(float[])').ts, 'overload 2');
  assert.equal(memberOf(audit.inventory, F, 'mark(java.lang.String)').calls, 1);
  assert.equal(memberOf(audit.inventory, F, 'mark(float[])').calls, 1);
  // ... but nothing shows that the chain runs either Java shape in the branch of its overload: both are reported
  assert.deepEqual(familyDefects(audit).filter((d) => d.kind === 'shadowed').map((d) => d.member).sort(),
    [`${F}#mark(float[])`, `${F}#mark(java.lang.String)`]);
  assert.match(familyDefects(audit).find((d) => d.member === `${F}#mark(float[])`).detail, /branches 1, 2 may take arguments of its Java types/);
  const calls = familyDefects(audit).filter((d) => d.kind === 'call' && d.at.startsWith('sh3djs/src/Family.js')).map((d) => d.at);
  // f.place(true) and f.place(1): one argument that is not a string, so the plain else, which stands for place(Base) only
  // (f.place(1, 2) is taken by the arguments.length branch)
  assert.ok(calls.includes(jsAt(9)) && calls.includes(jsAt(11)), calls.join(', '));
  assert.ok(!calls.includes(jsAt(7)) && !calls.includes(jsAt(8)) && !calls.includes(jsAt(10)), calls.join(', '));
  // f.place(anything): an argument of no known type, which the chain cannot place (nor this.place(anything) in the TS)
  assert.deepEqual(audit.unverified.filter((u) => u.at.startsWith('sh3djs/src/Family.js')).map((u) => u.at), [jsAt(12), jsAt(17)]);
  assert.deepEqual(audit.unverified.filter((u) => u.at.includes('Family.ts')).map((u) => u.site.call), ['this.place(anything)']);
  assert.deepEqual(familyDefects(audit).filter((d) => d.at && d.at.includes('Family.ts')), []);
});

// place as a strict rewrite writes it (docs/AUDIT.md, "A rest parameter and its type guards"): each overload signature takes its
// shape as a labelled tuple, the implementation one rest parameter of their union, and the chain tests args.length and a static
// type guard of the class, which TypeScript narrows the union with
const REST_PLACE = TS_FAMILY.replace(`    public place(name: string): void;
    public place(base: Base): void;
    public place(x: number, y: number): void;
    public place(arg: string | Base | number, y?: number): void {
        if (typeof arg === 'string') {
        } else if (arguments.length === 2) {
        } else {
        }
    }
`, `    public place(...args: Family.NamePlace): void;
    public place(...args: Family.BasePlace): void;
    public place(...args: Family.PointPlace): void;
    public place(...args: Family.NamePlace | Family.BasePlace | Family.PointPlace): void {
        if (args.length === 1 && Family.isNamePlace(args)) {
        } else if (args.length === 2) {
        } else {
        }
    }

    private static isNamePlace(args: Family.NamePlace | Family.BasePlace): args is Family.NamePlace {
        return typeof args[0] === 'string';
    }
`).replace('namespace Family {\n', `namespace Family {
    export type NamePlace = [name: string];
    export type BasePlace = [base: Base];
    export type PointPlace = [x: number, y: number];
`);

test('auditTypeScript reads overload signatures of labelled tuples, and a chain over a rest parameter and its static type guards', () => {
  assert.notEqual(REST_PLACE, TS_FAMILY);
  const placeIds = ['place(java.lang.String)', 'place(com.eteks.sweethome3d.model.Base)', 'place(float,float)'];
  const placeLines = [7, 8, 9, 10, 11, 12].map(jsAt);
  const placeView = (audit) => ({
    members: placeIds.map((id) => [memberOf(audit.inventory, F, id).ts, memberOf(audit.inventory, F, id).calls]),
    jsDefects: familyDefects(audit).filter((d) => d.kind === 'call' && placeLines.includes(d.at)).map((d) => d.at),
    jsUnverified: audit.unverified.filter((u) => placeLines.includes(u.at)).map((u) => u.at),
    tsUnverified: audit.unverified.filter((u) => u.at.includes('Family.ts') && u.site.call.startsWith('this.place(')).map((u) => u.site.call),
    tsDefects: familyDefects(audit).filter((d) => d.at && d.at.includes('Family.ts')),
  });
  // the same answers as the fixture's (string | Base | number, y?) implementation: overloads 1-3 with their calls, f.place(true) and
  // f.place(1) taken by the plain else, whose BasePlace refuses them, f.place(anything) and this.place(anything) unverified
  const rest = placeView(familyAudit(REST_PLACE));
  assert.deepEqual(rest, placeView(familyAudit()));
  assert.deepEqual(rest.members, [['overload 1', 2], ['overload 2', 3], ['overload 3', 2]]);
  assert.deepEqual(rest.jsDefects, [jsAt(9), jsAt(11)]);
  assert.deepEqual(rest.tsDefects, []);
  // a guard is read only when it is one `return <test>;` with a type predicate: a guard of two statements, or a plain boolean
  // method, leaves place(String) and place(Base) on branches the chain cannot tell apart
  const unread = [
    REST_PLACE.replace("        return typeof args[0] === 'string';\n", "        const first = args[0];\n        return typeof first === 'string';\n"),
    REST_PLACE.replace('): args is Family.NamePlace {', '): boolean {'),
  ];
  for (const text of unread) {
    assert.notEqual(text, REST_PLACE);
    assert.deepEqual(familyDefects(familyAudit(text)).filter((d) => d.kind === 'shadowed' && d.member.includes('#place(')).map((d) => d.member).sort(),
      [`${F}#place(com.eteks.sweethome3d.model.Base)`, `${F}#place(java.lang.String)`]);
  }
});

test('auditTypeScript reads a rest-parameter chain after locals declared without a value, which its branches assign', () => {
  // A strict constructor keeps an argument of each shape for after the chain (plan 4, Task 7, the home furniture family): it declares
  // the local first, with no value, and each branch assigns it. Such a declaration cannot change what the chain's tests answer, so the
  // chain still starts the body; a declaration with a value is a statement before the chain, as any other
  const declared = REST_PLACE.replace('        if (args.length === 1 && Family.isNamePlace(args)) {\n        } else if (args.length === 2) {\n        } else {\n        }\n',
    '        let first: string | Base | number;\n        let second: number | undefined, third: number | undefined;\n'
    + '        if (args.length === 1 && Family.isNamePlace(args)) {\n            first = args[0];\n        } else if (args.length === 2) {\n'
    + '            [first, second] = args;\n        } else {\n            first = args[0];\n        }\n');
  assert.notEqual(declared, REST_PLACE);
  const placeIds = ['place(java.lang.String)', 'place(com.eteks.sweethome3d.model.Base)', 'place(float,float)'];
  const members = (audit) => placeIds.map((id) => [memberOf(audit.inventory, F, id).ts, memberOf(audit.inventory, F, id).calls]);
  const audit = familyAudit(declared);
  assert.deepEqual(familyDefects(audit).filter((d) => d.kind === 'form2-without-chain'
    || (d.kind === 'shadowed' && d.member.includes('#place('))), []);
  assert.deepEqual(members(audit), members(familyAudit(REST_PLACE)));
  const valued = declared.replace('        let first: string | Base | number;\n', '        let first: string | Base | number = args[0];\n');
  assert.notEqual(valued, declared);
  assert.equal(familyDefects(familyAudit(valued)).filter((d) => d.kind === 'form2-without-chain').length, 1);
});

test('auditTypeScript reads an element of a tuple by its own type, not by the type of the tuple\'s first member', () => {
  // args[2] of a rest parameter of tuples, passed on in a strict constructor (plan 4, Task 7: super(args[0], piece, args[2])): the
  // element's type is the checker's (string[] | null there), where the rule for list[0] of an array took the first member's
  const pair = TS_FAMILY.replace('        this.resize(1);\n', '        const pair: [string, number] = ["a", 2];\n        this.resize(pair[1]);\n');
  assert.notEqual(pair, TS_FAMILY);
  const at = (audit) => familyDefects(audit).filter((d) => d.kind === 'call' && d.at && d.at.includes('Family.ts'));
  assert.deepEqual(at(familyAudit(pair)), []);
  // ... and a tuple element of the wrong type is still refused: pair[0], a string, and element 0 of a union of tuples
  const first = TS_FAMILY.replace('        this.resize(1);\n', '        const pair: [string, number] = ["a", 2];\n        this.resize(pair[0]);\n');
  assert.notEqual(first, TS_FAMILY);
  assert.equal(at(familyAudit(first)).length, 1);
  const union = TS_FAMILY.replace('        this.resize(1);\n',
    '        const pair: [string, number] | [string, boolean] = ["a", 2];\n        this.resize(pair[0]);\n');
  assert.notEqual(union, TS_FAMILY);
  assert.equal(at(familyAudit(union)).length, 1);
  // the element of a plain array still reads as its element type: a string array's element is refused by resize(float)
  const list = TS_FAMILY.replace('        this.resize(1);\n', '        const names: string[] = ["a"];\n        this.resize(names[0]);\n');
  assert.notEqual(list, TS_FAMILY);
  assert.equal(at(familyAudit(list)).length, 1);
});

test('auditTypeScript reads a tuple overload by position, and refuses one it cannot hold to one Java shape (near misses)', () => {
  const placeIds = ['place(java.lang.String)', 'place(com.eteks.sweethome3d.model.Base)', 'place(float,float)'];
  const members = (audit) => placeIds.map((id) => [memberOf(audit.inventory, F, id).ts, memberOf(audit.inventory, F, id).calls]);
  const variant = (from, to) => { const text = REST_PLACE.replace(from, to); assert.notEqual(text, REST_PLACE); return familyAudit(text); };
  const memberDefects = (audit, id) => familyDefects(audit).filter((d) => d.member === `${F}#${id}`).map((d) => d.kind);
  // an unlabelled member is read by position, its type checked: the same answers as the labelled tuple, and a written-in-place tuple too
  const expected = members(familyAudit(REST_PLACE));
  assert.deepEqual(members(variant('export type NamePlace = [name: string];', 'export type NamePlace = [string];')), expected);
  assert.deepEqual(members(variant('    public place(...args: Family.NamePlace): void;\n', '    public place(...args: [name: string]): void;\n')), expected);
  // an unlabelled member of the wrong type: place(String) has no overload that takes it
  const wrong = variant('export type NamePlace = [name: string];', 'export type NamePlace = [number];');
  assert.deepEqual(memberDefects(wrong, 'place(java.lang.String)'), ['kept-without-branch']);
  // a member dropped: place(float,float) has no overload of two parameters
  const dropped = variant('export type PointPlace = [x: number, y: number];', 'export type PointPlace = [x: number];');
  assert.deepEqual(memberDefects(dropped, 'place(float,float)'), ['kept-without-branch']);
  // an optional or a rest member, or a tuple the audit cannot find written: a diagnostic, which fails --check
  for (const [from, to] of [
    ['export type PointPlace = [x: number, y: number];', 'export type PointPlace = [x: number, y?: number];'],
    ['export type PointPlace = [x: number, y: number];', 'export type PointPlace = [number, number?];'],
    ['export type NamePlace = [name: string];', 'export type NamePlace = [...names: string[]];'],
    ['export type NamePlace = [name: string];', 'export type NamePlace = Readonly<[name: string]> extends infer T ? [name: string] : never;'],
  ]) {
    const audit = variant(from, to);
    const tuples = audit.diagnostics.filter((d) => d.includes(': tuple overload: '));
    assert.equal(tuples.length, 1, to);
    assert.match(tuples[0], /^sh3djs\/src\/core\/model\/Family\.ts:\d+: tuple overload: /);
    assert.deepEqual(checkProblems({ diagnostics: audit.diagnostics }), tuples, to);
  }
  assert.deepEqual(familyAudit(REST_PLACE).diagnostics, []);
});

test('auditTypeScript follows an alias of an alias to a tuple (item 21)', () => {
  const placeIds = ['place(java.lang.String)', 'place(com.eteks.sweethome3d.model.Base)', 'place(float,float)'];
  const members = (audit) => placeIds.map((id) => [memberOf(audit.inventory, F, id).ts, memberOf(audit.inventory, F, id).calls]);
  const variant = (from, to) => { const text = REST_PLACE.replace(from, to); assert.notEqual(text, REST_PLACE); return familyAudit(text); };
  const tupleDiagnostics = (audit) => audit.diagnostics.filter((d) => d.includes(': tuple overload: '));
  // NamePlace = Name, Name = [name: string]: one alias more, the same answers as the plain alias, and no diagnostic
  const chained = variant('export type NamePlace = [name: string];', 'type Name = [name: string];\n    export type NamePlace = Name;');
  assert.deepEqual(members(chained), members(familyAudit(REST_PLACE)));
  assert.deepEqual(chained.diagnostics, []);
  // three links, the middle one parenthesised, and a tuple of the wrong type still refused at its end
  const three = variant('export type NamePlace = [name: string];', 'type Name = [name: string];\n    type Middle = (Name);\n    export type NamePlace = Middle;');
  assert.deepEqual(members(three), members(familyAudit(REST_PLACE)));
  const wrong = variant('export type NamePlace = [name: string];', 'type Name = [number];\n    export type NamePlace = Name;');
  assert.deepEqual(familyDefects(wrong).filter((d) => d.member === `${F}#place(java.lang.String)`).map((d) => d.kind), ['kept-without-branch']);
  // an alias that ends in something that is not a plain tuple is still a diagnostic
  const conditional = variant('export type NamePlace = [name: string];',
    'type Name = Readonly<[name: string]> extends infer T ? [name: string] : never;\n    export type NamePlace = Name;');
  assert.equal(tupleDiagnostics(conditional).length, 1);
});

// A circular chain (a TypeScript error of its own) ends the walk at its first repeat: the audit returns, it does not loop. A walk that
// looped would block the thread, which no node:test timeout interrupts: the case runs in a child process of this file (named by the
// variable), and the parent fails when the child does not end in 60 s.
const CIRCULAR_CHILD = 'JAVA_SIGNATURES_CIRCULAR_CHILD';
if (process.env[CIRCULAR_CHILD] === undefined) {
  test('auditTypeScript stops at a circular alias chain (item 21): the child run ends before its timeout', () => {
    const { NODE_TEST_CONTEXT, ...env } = process.env; // the child is its own test run, not a subtest of this one
    const run = spawnSync(process.execPath, ['--test', '--test-name-pattern=the circular chain walk', fileURLToPath(import.meta.url)],
      { env: { ...env, [CIRCULAR_CHILD]: '1' }, encoding: 'utf8', timeout: 60000 });
    assert.equal(run.error, undefined, 'the circular chain did not end in 60 s');
    assert.equal(run.status, 0, run.stdout);
    assert.match(run.stdout, /ℹ pass 1\b/);
  });
} else {
  test('the circular chain walk returns without a tuple diagnostic', () => {
    const circular = familyAudit(REST_PLACE.replace('export type NamePlace = [name: string];', 'type Name = NamePlace;\n    export type NamePlace = Name;'));
    assert.deepEqual(circular.diagnostics.filter((d) => d.includes(': tuple overload: ')), []);
  });
}

test('auditTypeScript leaves undecided a type guard that calls guards too deep, and stops (one calling itself)', () => {
  const recursive = REST_PLACE.replace("        return typeof args[0] === 'string';\n", '        return Family.isNamePlace(args);\n');
  assert.notEqual(recursive, REST_PLACE);
  const audit = familyAudit(recursive);
  assert.deepEqual(familyDefects(audit).filter((d) => d.kind === 'shadowed' && d.member.includes('#place(')).map((d) => d.member).sort(),
    [`${F}#place(com.eteks.sweethome3d.model.Base)`, `${F}#place(java.lang.String)`]);
});

test('auditTypeScript maps each shape of a form-3 split onto the method its @java tag names', () => {
  const audit = familyAudit();
  const kind = memberOf(audit.inventory, F, `derive(${F}.Kind)`);
  const size = memberOf(audit.inventory, F, 'derive(float)');
  assert.equal(kind.ts, '@java derive');
  assert.equal(size.ts, '@java deriveWithSize');
  assert.equal(kind.calls, 1);
  assert.equal(size.calls, 1);
  assert.deepEqual(familyDefects(audit).filter((d) => (d.kind === 'kept-without-branch' || d.kind === 'shadowed') && d.member.includes('#derive(')), []);
  assert.deepEqual(audit.diagnostics, []);
  // the wrong rename: f.derive(2) meant deriveWithSize, but a number is not a Kind (Java would have run derive(float))
  const wrong = familyDefects(audit).filter((d) => d.kind === 'call' && d.at === jsAt(18));
  assert.equal(wrong.length, 1);
  assert.match(wrong[0].detail, /argument 1 is a number, not a Kind/);
});

test('auditTypeScript checks a plain function against the Java types of every shape of its name: an untagged form-3 split is a defect', () => {
  // probe A: the @java tags left out; derive(float) would land on derive(kind: Family.Kind), which a float does not fit
  const untagged = TS_FAMILY.replace('    /** @java derive(com.eteks.sweethome3d.model.Family.Kind) */\n', '').replace('    /** @java derive(float) */\n', '');
  assert.notEqual(untagged, TS_FAMILY);
  const audit = familyAudit(untagged);
  assert.equal(memberOf(audit.inventory, F, `derive(${F}.Kind)`).ts, 'method');
  assert.equal(memberOf(audit.inventory, F, 'derive(float)').ts, 'missing');
  const lost = familyDefects(audit).filter((d) => d.kind === 'kept-without-branch');
  assert.deepEqual(lost.map((d) => d.member), [`${F}#derive(float)`]);
  assert.equal(lost[0].detail, 'the plain TS method derive does not take arguments of its Java types: argument 1 is number, it declares Family.Kind');
  // the telescoping resize and constructor still take every shape of their names
  assert.equal(memberOf(audit.inventory, F, 'resize(float)').ts, '@java resize');
  assert.equal(memberOf(audit.inventory, F, 'Family(java.lang.String)').ts, 'method');
});

test('auditTypeScript reports a @java tag on a member whose name is neither the Java name nor <javaName>With...', () => {
  // probe D: deriveWithSize tagged with resize(float); resize keeps its own tag, derive(float) is left with no member
  const misnamed = TS_FAMILY.replace('/** @java derive(float) */', '/** @java resize(float) */');
  assert.notEqual(misnamed, TS_FAMILY);
  const audit = familyAudit(misnamed);
  assert.equal(audit.diagnostics.length, 1);
  assert.match(audit.diagnostics[0], /^sh3djs\/src\/core\/model\/Family\.ts:\d+: @java resize\(float\): deriveWithSize is neither resize nor resizeWith<ParamName>$/);
  assert.deepEqual(checkProblems({ diagnostics: audit.diagnostics }), audit.diagnostics);
  assert.equal(memberOf(audit.inventory, F, 'resize(float)').ts, '@java resize');
  assert.deepEqual(familyDefects(audit).filter((d) => d.kind === 'kept-without-branch').map((d) => d.member), [`${F}#derive(float)`]);
  // a constructor shape belongs to the constructor or a static factory <Class>With...; a method shape not to the constructor
  const factories = TS_FAMILY.replace('    public constructor(name: string, size: number = 1) {\n    }\n',
    `    /** @java derive(float) */
    public constructor(name: string, size: number = 1) {
    }

    /** @java Family(java.lang.String) */
    public static FamilyWithName(name: string): Family {
        return new Family(name);
    }

    /** @java Family(java.lang.String,float) */
    public static create(name: string, size: number): Family {
        return new Family(name, size);
    }
`);
  assert.notEqual(factories, TS_FAMILY);
  const made = familyAudit(factories);
  assert.deepEqual(made.diagnostics.map((d) => d.replace(/^[^:]+:\d+: /, '')), [
    '@java derive(float): constructor is not derive',
    '@java Family(java.lang.String,float): static create is neither Family nor FamilyWith<ParamName>',
  ]);
  assert.equal(memberOf(made.inventory, F, 'Family(java.lang.String)').ts, '@java static FamilyWithName');
});

test('auditTypeScript reports a @java tag naming a constructor of another class, or a static shape on an instance member and back', () => {
  // Sub's constructor tagged with Base(String): javaShapeById finds it among Sub's ancestors, but a constructor is its class's own
  const subTagged = TS_SUB.replace('    public constructor() {', '    /** @java Base(java.lang.String) */\n    public constructor() {');
  assert.notEqual(subTagged, TS_SUB);
  const inventory = buildInventory({ java: JAVA, adapters: ADAPTERS });
  const sub = auditTypeScript({ inventory, ts: TS_FILES.map((f) => (f.text === TS_SUB ? { ...f, text: subTagged } : f)) });
  assert.deepEqual(sub.diagnostics.map((d) => d.replace(/^[^:]+:\d+: /, '')), [
    '@java Base(java.lang.String): Base(java.lang.String) is a constructor of model.Base, not of model.Sub',
  ]);
  // the same on a static factory of Sub named after Base
  const factory = TS_SUB.replace('    public shared$java_lang_String', `    /** @java Base(java.lang.String) */
    public static BaseWithName(name: string): Sub {
        return new Sub();
    }

    public shared$java_lang_String`);
  assert.notEqual(factory, TS_SUB);
  const made = auditTypeScript({ inventory, ts: TS_FILES.map((f) => (f.text === TS_SUB ? { ...f, text: factory } : f)) });
  assert.deepEqual(made.diagnostics.map((d) => d.replace(/^[^:]+:\d+: /, '')), [
    '@java Base(java.lang.String): Base(java.lang.String) is a constructor of model.Base, not of model.Sub',
  ]);
  // Family: an instance shape (derive(float)) on a static method, a static shape (count(int)) on an instance method
  const statics = FAMILY.replace('  public enum Kind', '  public static void count(int n) {\n  }\n\n  public enum Kind');
  assert.notEqual(statics, FAMILY);
  const swapped = TS_FAMILY.replace('    /** @java derive(float) */\n    public deriveWithSize', '    /** @java derive(float) */\n    public static deriveWithSize')
    .replace('    public uses(base: Base', '    /** @java count(int) */\n    public count(n: number): void {\n    }\n\n    public uses(base: Base')
    .replace('        this.deriveWithSize(2);\n', '        Family.deriveWithSize(2);\n');
  assert.notEqual(swapped, TS_FAMILY);
  assert.deepEqual(familyAudit(swapped, JS_FAMILY, statics).diagnostics.map((d) => d.replace(/^[^:]+:\d+: /, '')), [
    '@java derive(float): static deriveWithSize is static, derive(float) is an instance method',
    '@java count(int): count is an instance method, count(int) is static',
  ]);
  // the fixtures as written: no diagnostic
  assert.deepEqual(auditTypeScript({ inventory, ts: TS_FILES }).diagnostics, []);
  assert.deepEqual(familyAudit().diagnostics, []);
});

test('auditTypeScript reports the kept shapes a form-2 chain hands to the branch of another overload', () => {
  // probe C: the first test takes every non-null argument, so place(Base) and place(float, float) run the string branch
  const greedy = TS_FAMILY.replace("        if (typeof arg === 'string') {\n        } else if (arguments.length === 2) {",
    "        if (arg != null) {\n        } else if (arguments.length === 2) {");
  assert.notEqual(greedy, TS_FAMILY);
  const audit = familyAudit(greedy);
  const shadowed = familyDefects(audit).filter((d) => d.kind === 'shadowed' && d.member.includes('#place('));
  assert.deepEqual(shadowed.map((d) => d.member).sort(), [`${F}#place(com.eteks.sweethome3d.model.Base)`, `${F}#place(float,float)`]);
  assert.match(shadowed.find((d) => d.member.endsWith('#place(float,float)')).detail, /branch 1 of place, the branch of place\(java\.lang\.String\)/);
  // the fixture as written: each shape has a branch of its own
  assert.deepEqual(familyDefects(familyAudit()).filter((d) => d.kind === 'shadowed' && d.member.includes('#place(')), []);
});

// Family's two constructor shapes on one branch of a form-2 chain, each with its own overload signature (Ruling P)
const sharedConstructor = (signatures) => TS_FAMILY.replace('    public constructor(name: string, size: number = 1) {\n    }\n',
  `${signatures}    public constructor(name: string, size: number = 1, extra?: boolean) {
        if (typeof name === 'string') {
        } else {
        }
    }
`);
const familyConstructorProblems = (audit) => familyDefects(audit).filter((d) => (d.member && d.member.includes('#Family(')) || d.kind === 'overload-without-shape');

test('auditTypeScript lets several overload signatures share a branch of a form-2 chain when each stands for its own Java shape (Ruling P)', () => {
  const tagged = sharedConstructor(`    /** @java Family(java.lang.String) */
    public constructor(name: string);
    /** @java Family(java.lang.String,float) */
    public constructor(name: string, size: number);
`);
  for (const ts of [tagged, tagged.replace(/ {4}\/\*\* @java Family\([^)]*\) \*\/\n/g, '')]) {
    const audit = familyAudit(ts);
    // both shapes reach the chain's first branch, as Family.java's this(name, 1) shares the 2-argument body (shapes of other
    // types on one branch stay shadowed: the greedy place chain below)
    assert.match(memberOf(audit.inventory, F, 'Family(java.lang.String)').ts, /overload 1$/);
    assert.match(memberOf(audit.inventory, F, 'Family(java.lang.String,float)').ts, /overload 2$/);
    assert.deepEqual(familyConstructorProblems(audit), []);
    assert.deepEqual(audit.diagnostics, []);
  }
});

test('Ruling P near misses: an overload signature no Java shape maps onto, two signatures tagged with one shape', () => {
  // a third signature: no Java shape has three arguments
  const extra = familyAudit(sharedConstructor(`    /** @java Family(java.lang.String) */
    public constructor(name: string);
    /** @java Family(java.lang.String,float) */
    public constructor(name: string, size: number);
    public constructor(name: string, size: number, extra: boolean);
`));
  const unmapped = familyConstructorProblems(extra);
  assert.deepEqual(unmapped.map((d) => d.kind), ['overload-without-shape']);
  assert.match(unmapped[0].at, /^sh3djs\/src\/core\/model\/Family\.ts:\d+$/);
  assert.equal(unmapped[0].detail, 'overload 3 of the constructor of model.Family stands for no kept Java shape');
  // two signatures tagged with one Java shape: the second tag is a diagnostic, which fails --check
  const twice = familyAudit(sharedConstructor(`    /** @java Family(java.lang.String) */
    public constructor(name: string);
    /** @java Family(java.lang.String) */
    public constructor(name: string, size: number);
`));
  assert.equal(twice.diagnostics.length, 1);
  assert.match(twice.diagnostics[0], /: @java Family\(java\.lang\.String\): already named at sh3djs\/src\/core\/model\/Family\.ts:\d+$/);
  assert.deepEqual(checkProblems({ diagnostics: twice.diagnostics }), twice.diagnostics);
  // a signature tagged with a private Java shape stands for it (private shapes are not listed, but a Java this(...) calls them)
  const privateShape = FAMILY.replace('  public Family(String name, float size) {\n  }\n',
    '  public Family(String name, float size) {\n  }\n\n  private Family(String name, float size, boolean extra) {\n  }\n');
  assert.notEqual(privateShape, FAMILY);
  const withPrivate = familyAudit(sharedConstructor(`    /** @java Family(java.lang.String) */
    public constructor(name: string);
    /** @java Family(java.lang.String,float) */
    public constructor(name: string, size: number);
    /** @java Family(java.lang.String,float,boolean) */
    public constructor(name: string, size: number, extra: boolean);
`), JS_FAMILY, privateShape);
  assert.deepEqual(familyConstructorProblems(withPrivate), []);
  assert.deepEqual(withPrivate.diagnostics, []);
});

// Family with a third constructor, Family(String, Base): three shapes on the first branch of the constructor's chain (Ruling Q)
const FAMILY_BASE = FAMILY.replace('  public Family(String name, float size) {\n  }\n',
  '  public Family(String name, float size) {\n  }\n\n  public Family(String name, Base base) {\n  }\n');
const FAMILY_BASE_FIRST = FAMILY.replace('  public Family(String name, float size) {\n  }\n',
  '  public Family(String name, Base base) {\n  }\n\n  public Family(String name, float size) {\n  }\n');
const threeConstructors = TS_FAMILY.replace('    public constructor(name: string, size: number = 1) {\n    }\n',
  `    /** @java Family(java.lang.String) */
    public constructor(name: string);
    /** @java Family(java.lang.String,float) */
    public constructor(name: string, size: number);
    /** @java Family(java.lang.String,com.eteks.sweethome3d.model.Base) */
    public constructor(name: string, base: Base);
    public constructor(name: string, sizeOrBase?: number | Base) {
        if (typeof name === 'string') {
        } else {
        }
    }
`);

test('Ruling Q: every shape already on a branch must telescope with the next one, whatever their order', () => {
  assert.notEqual(FAMILY_BASE, FAMILY);
  assert.notEqual(FAMILY_BASE_FIRST, FAMILY);
  assert.notEqual(threeConstructors, TS_FAMILY);
  // Family(String) first, then (String, float) and (String, Base): each telescopes with Family(String), but not with each other
  const shadowed = (javaText) => familyDefects(familyAudit(threeConstructors, JS_FAMILY, javaText))
    .filter((d) => d.kind === 'shadowed' && d.member.includes('#Family('));
  const afterFloat = shadowed(FAMILY_BASE);
  assert.deepEqual(afterFloat.map((d) => d.member), [`${F}#Family(java.lang.String,com.eteks.sweethome3d.model.Base)`]);
  assert.match(afterFloat[0].detail, /branch 1 of the constructor, the branch of Family\(java\.lang\.String,float\)/);
  // the same shapes in the other Java order: the later of the two is reported
  const afterBase = shadowed(FAMILY_BASE_FIRST);
  assert.deepEqual(afterBase.map((d) => d.member), [`${F}#Family(java.lang.String,float)`]);
  assert.match(afterBase[0].detail, /the branch of Family\(java\.lang\.String,com\.eteks\.sweethome3d\.model\.Base\)/);
});

test('Ruling Q: two kept shapes on one overload signature are reported; a form-1 signature with optional parameters is not', () => {
  // Family(String) and Family(String, float) tagged on one overload signature (Task 8's first TextStyle constructors)
  const shared = familyAudit(TS_FAMILY.replace('    public constructor(name: string, size: number = 1) {\n    }\n',
    `    /**
     * @java Family(java.lang.String)
     * @java Family(java.lang.String,float)
     */
    public constructor(name: string, size?: number);
    public constructor(name: string, size: number = 1) {
        if (typeof name === 'string') {
        } else {
        }
    }
`));
  const problems = familyDefects(shared).filter((d) => d.member && d.member.includes('#Family('));
  assert.deepEqual(problems.map((d) => [d.kind, d.member]), [['overload-shared', `${F}#Family(java.lang.String,float)`]]);
  assert.match(problems[0].detail, /overload 1 of the constructor is already the signature of Family\(java\.lang\.String\): form 2 takes one overload signature per kept Java shape$/);
  // the fixture as written: the constructor (plain, optional size) and resize (three @java tags on one plain signature) are form 1
  const plain = familyAudit();
  assert.deepEqual(familyDefects(plain).filter((d) => d.kind === 'overload-shared'), []);
  assert.deepEqual(familyDefects(plain).filter((d) => d.member && (d.member.includes('#Family(') || d.member.includes('#resize('))), []);
});

// Family with a `*Property` twin pair, as FurnitureController.sortFurniture(String) and sortFurniture(SortableProperty) (FC:673, :697):
// the enum is erased by the adapter's rule (its name ends with `Property`), so the two shapes take the same JS type, a string
const SORT_JAVA = FAMILY.replace('  public enum Kind { LEFT, RIGHT }\n', `  public void sort(String name) {
  }

  /** @deprecated use sort(String) */
  public void sort(SortProperty property) {
  }

  public enum Kind { LEFT, RIGHT }

  public enum SortProperty { NAME, WIDTH }
`);
const sortTwinAudit = (decl) => familyAudit(TS_FAMILY.replace('    public mark(name: string): void;', `${decl}\n    public mark(name: string): void;`), JS_FAMILY, SORT_JAVA);
const SORT_STRING = 'sort(java.lang.String)';
const SORT_ENUM = 'sort(com.eteks.sweethome3d.model.Family.SortProperty)';
const sortProblems = (audit) => familyDefects(audit).filter((d) => (d.member && d.member.includes('#sort(')) || (d.at && d.at.includes('Family.ts') && /sort/.test(d.detail)));

test('V3-T1-1: a *Property twin is form 1 (docs/AUDIT.md): both shapes tagged on one plain signature, no defect and no note', () => {
  assert.notEqual(SORT_JAVA, FAMILY);
  const audit = sortTwinAudit(`    /**
     * @java sort(java.lang.String)
     * @java sort(com.eteks.sweethome3d.model.Family.SortProperty)
     */
    public sort(name: string): void {
    }
`);
  assert.deepEqual(sortProblems(audit), []);
  assert.deepEqual(audit.notes.filter((n) => n.member.includes('#sort(')), []);
  assert.deepEqual(audit.diagnostics, []);
  assert.equal(memberOf(audit.inventory, F, SORT_STRING).ts, '@java sort');
  assert.equal(memberOf(audit.inventory, F, SORT_ENUM).ts, '@java sort');
});

test('V3-T1-1: a *Property twin may also be form 2, one tagged overload signature per shape sharing a branch, as the boxed twins are (a note)', () => {
  const audit = sortTwinAudit(`    /** @java sort(java.lang.String) */
    public sort(name: string): void;
    /** @java sort(com.eteks.sweethome3d.model.Family.SortProperty) */
    public sort(property: string): void;
    public sort(arg: string): void {
        if (typeof arg === 'string') {
        } else {
        }
    }
`);
  assert.deepEqual(sortProblems(audit), []);
  assert.equal(memberOf(audit.inventory, F, SORT_STRING).ts, '@java sort overload 1');
  assert.equal(memberOf(audit.inventory, F, SORT_ENUM).ts, '@java sort overload 2');
  assert.deepEqual(audit.notes.filter((n) => n.member.includes('#sort(')).map((n) => [n.kind, n.member]),
    [['shadowed-by-property-twin', `${F}#${SORT_ENUM}`]]);
  assert.match(audit.notes.find((n) => n.member.includes('#sort(')).detail, /reach branch 1 of sort, the branch of sort\(java\.lang\.String\)/);
});

test('V3-T1-1 near miss: two *Property twin signatures of one JS type need their @java tags (the type cannot tell them apart)', () => {
  const audit = sortTwinAudit(`    public sort(name: string): void;
    public sort(property: string): void;
    public sort(arg: string): void {
        if (typeof arg === 'string') {
        } else {
        }
    }
`);
  assert.deepEqual(familyDefects(audit).filter((d) => d.kind === 'overload-without-shape').map((d) => d.detail),
    ['overload 1 of sort of model.Family stands for no kept Java shape', 'overload 2 of sort of model.Family stands for no kept Java shape']);
});

test('auditTypeScript reports a @java tag naming a shape the Java does not have, which fails --check, and a tagged member that cannot take its shape', () => {
  // deriveWithSize names derive(double), which Family does not have; a new deriveWithText(size: string) names derive(float)
  const wrong = TS_FAMILY.replace('/** @java derive(float) */\n    public deriveWithSize',
    '/** @java derive(float) */\n    public deriveWithText(size: string): void {\n    }\n\n    /** @java derive(double) */\n    public deriveWithSize');
  assert.notEqual(wrong, TS_FAMILY);
  const audit = familyAudit(wrong);
  assert.equal(audit.diagnostics.length, 1);
  assert.match(audit.diagnostics[0], /^sh3djs\/src\/core\/model\/Family\.ts:\d+: @java derive\(double\): com\.eteks\.sweethome3d\.model\.Family has no Java shape derive\(double\)$/);
  assert.deepEqual(checkProblems({ diagnostics: audit.diagnostics }), audit.diagnostics);
  assert.deepEqual(checkProblems({ diagnostics: ['Base.java:3: cannot resolve this(x)'] }), []);
  // derive(float) is tagged on deriveWithText(size: string), which a float never fits
  const lost = audit.defects.filter((d) => d.kind === 'kept-without-branch' && d.member === `${F}#derive(float)`);
  assert.equal(lost.length, 1);
  assert.match(lost[0].detail, /^@java deriveWithText \(sh3djs\/src\/core\/model\/Family\.ts\) does not take arguments of its Java types: argument 1 is number, it declares string$/);
});

test('auditTypeScript reports a live call of a JSweet mangled name the TS no longer has', () => {
  const audit = familyAudit();
  const gone = audit.defects.filter((d) => d.kind === 'call' && (d.at === jsAt(14) || d.at === jsAt(15)));
  // f.derive$float(2) (a typed receiver) and anything.place$java_lang_String("a") (no receiver type: no class has it)
  assert.deepEqual(gone.map((d) => [d.at, d.live]), [[jsAt(14), undefined], [jsAt(15), undefined]]);
  assert.match(gone[0].detail, /derive\$float/);
  // anything.move$float(1): Base still has it, a direct call of the implementation as before
  assert.equal(audit.defects.some((d) => d.at === jsAt(16)), false);
});

test('dispatchShapesOf gives the kept Java shapes of each JSweet dispatcher branch, never a hand-written form-2 chain (ruling A)', () => {
  const inventory = buildInventory({ java: [...JAVA, { path: MODEL + 'Family.java', text: FAMILY }, { path: MODEL + 'Styled.java', text: STYLED }], adapters: ADAPTERS });
  const guarded = TS_STYLED.replace("if (((typeof size === 'number') || size === null)) {\n            return <any>this.derive$com",
    "if (((typeof size === 'number' && Styled.Kind[size] !== undefined) || size === null)) {\n            return <any>this.derive$com");
  assert.notEqual(guarded, TS_STYLED);
  const shapes = dispatchShapesOf({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Family.ts', text: TS_FAMILY },
    { path: 'sh3djs/src/core/model/Styled.ts', text: guarded }], js: [] });
  const base = shapes.get('sh3djs/src/core/model/Base.ts');
  const plain = (slot) => ({ branches: Object.fromEntries(slot.branches), ambiguous: slot.ambiguous === 'all' ? 'all' : [...slot.ambiguous] });
  assert.deepEqual(plain(base.get('Base#constructor')), { branches: { 1: [['java.lang.String', 'float']], 2: [['java.lang.String']] }, ambiguous: [] });
  assert.deepEqual(plain(base.get('Base#move')), { branches: { 1: [['float', 'float']], 2: [['float']] }, ambiguous: [] });
  // Sub's dispatcher takes its own shared(String) and, through super, Base's shared(int)
  assert.deepEqual(plain(shapes.get('sh3djs/src/core/model/Sub.ts').get('Sub#shared')),
    { branches: { 1: [['java.lang.String']], 2: [['int']] }, ambiguous: [] });
  // derive(float) may be taken by branch 1 before its own branch 2 (a number may be a Kind): both branches it names are ambiguous
  const derive = plain(shapes.get('sh3djs/src/core/model/Styled.ts').get('Styled#derive'));
  assert.deepEqual(derive.ambiguous, [1, 2]);
  assert.deepEqual(derive.branches, { 1: [['com.eteks.sweethome3d.model.Styled.Kind']] });
  // Family has no JSweet dispatcher left: its form-2 place and its plain functions are not listed
  assert.deepEqual([...(shapes.get('sh3djs/src/core/model/Family.ts') || new Map()).keys()], []);
});

test('branchesNamed reads the branches a dispatch detail names, in either wording (Ruling O)', () => {
  assert.deepEqual(branchesNamed('branches 1, 2 may take it before branch 3'), [1, 2, 3]);
  assert.deepEqual(branchesNamed('branch 2 may take it before branch 3'), [2, 3]);
  assert.deepEqual(branchesNamed('for one of the kinds the argument may have: only branches 3, 4 may take it (the argument types are not known)'), [3, 4]);
  assert.deepEqual(branchesNamed('only branch 1 may take it'), [1]);
  assert.deepEqual(branchesNamed('dispatch too deep'), []);
  assert.deepEqual(branchesNamed(undefined), []);
});

test('dispatchShapesOf names the shapes that may reach each ambiguous branch as its candidates (Ruling O)', () => {
  const inventory = buildInventory({ java: [...JAVA, { path: MODEL + 'Family.java', text: FAMILY }, { path: MODEL + 'Styled.java', text: STYLED }], adapters: ADAPTERS });
  const guarded = TS_STYLED.replace("if (((typeof size === 'number') || size === null)) {\n            return <any>this.derive$com",
    "if (((typeof size === 'number' && Styled.Kind[size] !== undefined) || size === null)) {\n            return <any>this.derive$com");
  assert.notEqual(guarded, TS_STYLED);
  const shapes = dispatchShapesOf({ inventory, ts: [...TS_FILES, { path: 'sh3djs/src/core/model/Family.ts', text: TS_FAMILY },
    { path: 'sh3djs/src/core/model/Styled.ts', text: guarded }], js: [] });
  // derive(float) may be taken by branch 1 or by its own branch 2: a candidate of both; derive(Kind), placed at branch 1, is none
  assert.deepEqual(Object.fromEntries(shapes.get('sh3djs/src/core/model/Styled.ts').get('Styled#derive').candidates), { 1: [['float']], 2: [['float']] });
  // a dispatcher without doubt has no candidates
  assert.deepEqual([...shapes.get('sh3djs/src/core/model/Base.ts').get('Base#constructor').candidates], []);
});

test('placeShape keeps a slot whose ambiguous is \'all\' at \'all\' when a later shape names branches, and marks a shape left unplaced', () => {
  const slot = { branches: new Map(), ambiguous: new Set(), candidates: new Map() };
  // a doubt that names no branch (a caught throw, or too deep): any branch may take it
  placeShape(slot, { result: 'unverified', detail: '' }, ['float']);
  assert.equal(slot.ambiguous, 'all');
  // a later doubt naming branches 1 and 2 leaves it 'all' (it used to call 'all'.add, a TypeError)
  assert.doesNotThrow(() => placeShape(slot, { result: 'unverified', detail: 'only branches 1, 2 may take it', maybes: [1, 2] }, ['int']));
  assert.equal(slot.ambiguous, 'all');
  placeShape(slot, { result: 'unverified', detail: 'branch 1 may take it before branch 2' }, ['long']);
  assert.equal(slot.ambiguous, 'all');
  // a matched shape is placed at its branch whatever the doubt
  placeShape(slot, { result: 'matched', label: 'branch 2 -> f$int' }, ['int']);
  assert.deepEqual(Object.fromEntries(slot.branches), { 2: [['int']] });
  assert.equal(slot.unplaced, undefined);
  // a union argument one kind of which no branch takes (the union wrapper of dispatch: `unplaced`): the slot says so, which
  // keeps an empty branch's operands real (bin/lib/set-aside.mjs)
  const other = { branches: new Map(), ambiguous: new Set(), candidates: new Map() };
  placeShape(other, { result: 'unverified', detail: 'for one of the kinds the argument may have: no branch of the dispatcher takes these arguments', maybes: [1], unplaced: true }, ['float']);
  assert.deepEqual([...other.ambiguous], [1]);
  assert.deepEqual(Object.fromEntries(other.candidates), { 1: [['float']] });
  assert.equal(other.unplaced, true);
});

test('scriptSources reads the logic project\'s config under the name it had at the commit: tsconfig.core.json before the page-code wave, tsconfig.logic.json after', () => {
  const dir = mkdtempSync(join(tmpdir(), 'script-sources-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: dir, encoding: 'utf8' }).trim();
  try {
    git('init', '-q');
    mkdirSync(join(dir, 'sh3djs/src'), { recursive: true });
    mkdirSync(join(dir, 'bin/lib'), { recursive: true });
    writeFileSync(join(dir, 'bin/lib/build-dist.mjs'), "const APPLICATION_SOURCES = ['b.js'];");
    writeFileSync(join(dir, 'sh3djs/src/a.ts'), 'class A {}');
    writeFileSync(join(dir, 'sh3djs/src/b.js'), 'var b;');
    writeFileSync(join(dir, 'sh3djs/tsconfig.core.json'), JSON.stringify({ files: ['src/a.ts'] }));
    git('add', '.'); git('commit', '-q', '-m', 'old name');
    const before = git('rev-parse', 'HEAD');
    git('mv', 'sh3djs/tsconfig.core.json', 'sh3djs/tsconfig.logic.json');
    git('commit', '-q', '-m', 'renamed');
    const after = git('rev-parse', 'HEAD');
    for (const at of [before, after]) {
      const { ts, js, shipped } = scriptSources({ at, repo: dir });
      assert.deepEqual([ts.map((f) => f.path), js.map((f) => f.path), [...shipped]], [['sh3djs/src/a.ts'], ['sh3djs/src/b.js'], ['sh3djs/src/b.js', 'sh3djs/src/a.ts']], at);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
