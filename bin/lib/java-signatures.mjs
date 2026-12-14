// bin/lib/java-signatures.mjs: the Java signature inventory of the core and the audit of its call sites (docs/AUDIT.md).
//
// The core (sh3djs/src/core/{model,viewcontroller,io}) was converted from Java by JSweet: one TypeScript constructor per class
// and one method per overloaded name, each dispatching the Java overloads with `if` tests on `arguments` (typeof, instanceof,
// `__interfaces`), ending in `throw new Error('invalid overload')`. Upstream's JSweet adapter erased some Java signatures on
// purpose (@Deprecated elements, explicit lists, the keep-lists of three catalog constructors) and replaced a few bodies. A
// live call that reaches no kept shape throws, or runs the wrong body: that is the defect class this audit looks for.
//
// It reads, from git history (commit bb90e71, the last with Java; nothing Java is needed in the tree):
//   - every Java file of com.eteks.sweethome3d.{model,viewcontroller,io}, parsed with java-parser (exact-pinned dev
//     dependency): types, nested types, their constructors and methods, parameter types resolved to qualified names;
//   - upstream's adapters (SweetHome3DJSweetAdapter.java, SAXParserJSweetAdapter.java): the erase lists, the keep-lists, the
//     @Replace targets and the programmatic rules, applied to each member as JSweet did ("kept", "erased(<rule>)", "replaced");
// and, from the working tree (or another commit, --at), the TypeScript of the core and the hand-written sh3djs/src/*.js,
// with the TypeScript compiler API of the repo's own `typescript`:
//   - each kept Java shape is run through the TS dispatcher with arguments of its Java types (and each inherited shape
//     through the subclasses that declare the name again): the branch it reaches; defects: "kept-without-branch" (the
//     adapter kept it, the TS cannot run it), "body-lost" (its branch only sets field defaults: a this(...) chain into an
//     erased constructor), "shadowed" / "inherited-unreachable" (the dispatcher hands it to another shape);
//   - each call (`new X(...)`, `super(...)`, `x.m(...)`, `X.call(this, ...)`, `X.prototype.m.call(this, ...)`) of a
//     constructor or of a method whose Java name is overloaded is run through the same dispatcher with the static types the
//     checker gives its arguments (else the Java types of fields, results and parameters): matched, a defect ("call": no
//     branch can take it), or unverified (an argument or the receiver has no type the dispatcher's tests can decide).
//     Calls in a hand-written file the build does not ship (bin/lib/build-dist.mjs) are marked `live: false`.
//   - the functions stage 2 writes by hand in place of a dispatcher (docs/AUDIT.md, "Refactored overload families"): a plain
//     signature with optional parameters (form 1), TypeScript overload signatures over an if/else chain ending in a plain
//     `else` (form 2), separate methods (form 3), and the `@java <Java shape>` TSDoc tags that name the shapes each member
//     implements (a tag naming no Java shape is a diagnostic that fails --check and --write); a call of a JSweet mangled
//     name no core class declares any more is a "call" defect; an overload signature no kept Java shape maps onto is an
//     "overload-without-shape" defect (Ruling P; a signature tagged with a private Java shape stands for it), and a second kept
//     shape mapped onto one overload signature an "overload-shared" defect (Ruling Q); a function with overload signatures
//     whose body does not start with a form-2 chain is a "form2-without-chain" defect (nothing would check that it runs the
//     shapes mapped onto them).
//
// Scope ("wave 1", docs/superpowers/specs/2026-11-22-core-unit-tests-design.md, option 2): constructors, and every shape of
// a method name overloaded in its class or across its hierarchy; every other member is listed with scope "later". Private
// members are not listed (a private overload still counts for its class's dispatcher).
//
// Usage:
//   node bin/lib/java-signatures.mjs --write            regenerate tests/unit/core/java-signatures.json (npm run audit:signatures)
//   node bin/lib/java-signatures.mjs --check [--tree <dir>] [--git <repo>]
//                                                       regenerate in memory and compare with <dir>'s file (the TS and JS
//                                                       read from <dir>, default the repo root; the Java from <repo>'s
//                                                       history, default the repo root); exit 1 when they differ
//   node bin/lib/java-signatures.mjs --check-record [--tree <dir>] [--names <file>] [--git <repo>]
//                                                       the record check (checkRecord, run by npm test after the suites):
//                                                       every wave-1 entry tested (a reference to a test the run passed,
//                                                       <file> default <dir>/.coverage/test-names.json, refused when the
//                                                       test files differ from the run's) or exempt or on the allowlist,
//                                                       which must be within every committed allowlist since
//                                                       ALLOWLIST_SINCE in <repo>'s history (default <dir>; skipped when
//                                                       it has no .git); no live defect; every live unverified call
//                                                       classified by hand ("resolved"); exit 1 otherwise
//   node bin/lib/java-signatures.mjs --report [--at <rev>]
//                                                       print the defects and unverified calls of the TS/JS of <rev> (default
//                                                       the working tree), against the inventory; exit 1 when any live defect
// The hand-edited fields of the committed file are kept on --write (editsOf): the members' `tests` and `awaiting`, the unverified
// calls' `resolved` and `tests`; everything else is generated.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseJavaSource } from 'java-parser';
import { testFileDigests } from './test-files.mjs';
import { PROJECTS } from './core-files.mjs';

const ts = createRequire(import.meta.url)('typescript');
// how far the audit follows an argument (a local's initializer, a receiver's field, a call's result) before it gives up
const MAX_DEPTH = 16;

/**
 * The TypeScript name of each library type of `sh3djs/src/core/lib/`, by the Java qualified name it is checked against (page-code wave, plan 2,
 * P2-B), and of a bridge of `sh3djs/src/bridges/` that the audit names (`IllegalArgumentError`, the superclass of IllegalHomonymException; plan 3).
 * The Java side stays Java: this table is the one place that maps the two, so a rename of a class is one entry here.
 */
export const TS_NAMES = {
  'java.awt.Shape': 'Shape',
  'java.awt.Stroke': 'Stroke',
  'java.awt.BasicStroke': 'BasicStroke',
  'java.awt.geom.Arc2D': 'Arc2D',
  'java.awt.geom.ArcIterator': 'ArcIterator',
  'java.awt.geom.Area': 'Area',
  'java.awt.geom.AreaIterator': 'AreaIterator',
  'java.awt.geom.AffineTransform': 'AffineTransform',
  'java.awt.geom.CubicCurve2D': 'CubicCurve2D',
  'java.awt.geom.CubicIterator': 'CubicIterator',
  'java.awt.geom.Ellipse2D': 'Ellipse2D',
  'java.awt.geom.EllipseIterator': 'EllipseIterator',
  'java.awt.geom.FlatteningPathIterator': 'FlatteningPathIterator',
  'java.awt.geom.GeneralPath': 'GeneralPath',
  'java.awt.geom.IllegalPathStateException': 'IllegalPathStateException',
  'java.awt.geom.Line2D': 'Line2D',
  'java.awt.geom.LineIterator': 'LineIterator',
  'java.awt.geom.Path2D': 'GeomPath2D',
  'java.awt.geom.PathIterator': 'PathIterator',
  'java.awt.geom.Point2D': 'Point2D',
  'java.awt.geom.QuadCurve2D': 'QuadCurve2D',
  'java.awt.geom.RectIterator': 'RectIterator',
  'java.awt.geom.Rectangle2D': 'Rectangle2D',
  'java.awt.geom.RectangularShape': 'RectangularShape',
  'sun.awt.geom.AreaOp': 'AreaOp',
  'sun.awt.geom.ChainEnd': 'ChainEnd',
  'sun.awt.geom.Crossings': 'Crossings',
  'sun.awt.geom.Curve': 'AreaCurve',
  'sun.awt.geom.CurveLink': 'CurveLink',
  'sun.awt.geom.Edge': 'Edge',
  'sun.awt.geom.Order0': 'Order0',
  'sun.awt.geom.Order1': 'Order1',
  'sun.awt.geom.Order2': 'Order2',
  'sun.awt.geom.Order3': 'Order3',
  'sun.java2d.pisces.Curve': 'StrokeCurve',
  'sun.java2d.pisces.Dasher': 'Dasher',
  'sun.java2d.pisces.Stroker': 'Stroker',
  'java.lang.InternalError': 'GeomInternalError',
  'java.lang.IllegalArgumentException': 'IllegalArgumentError',
  'java.math.BigDecimal': 'BigDecimal',
  'java.math.RoundingMode': 'RoundingMode',
  'javax.swing.undo.AbstractUndoableEdit': 'AbstractUndoableEdit',
  'javax.swing.undo.CannotRedoException': 'CannotRedoException',
  'javax.swing.undo.CannotUndoException': 'CannotUndoException',
  'javax.swing.undo.CompoundEdit': 'CompoundEdit',
  'javax.swing.undo.UndoManager': 'UndoManager',
  'javax.swing.undo.UndoableEdit': 'UndoableEdit',
  'javax.swing.undo.UndoableEditSupport': 'UndoableEditSupport',
  'javax.swing.event.UndoableEditEvent': 'UndoableEditEvent',
  'javax.swing.event.UndoableEditListener': 'UndoableEditListener',
  'sun.java2d.pisces.Helpers': 'StrokeHelpers',
  'sun.awt.geom.PathConsumer2D': 'PathConsumer2D',
};

/** The TS name of a Java qualified name: the table's entry, else the name itself (a class the table does not list). */
export const tsNameOf = (java, names = TS_NAMES) => (Object.hasOwn(names, java) ? names[java] : java);

/** The Java qualified name of a TS name the table lists (the checker's name of a library class), else the name itself. */
const inverses = new WeakMap();
export const javaNameOf = (ts, names = TS_NAMES) => {
  if (!inverses.has(names)) inverses.set(names, new Map(Object.entries(names).map(([java, name]) => [name, java])));
  return inverses.get(names).get(ts) ?? ts;
};

export const SOURCE_COMMIT = 'bb90e71';
export const INVENTORY_PATH = 'tests/unit/core/java-signatures.json';
const JAVA_ROOT = 'sh3d/src/';
const CORE_PACKAGES = ['model', 'viewcontroller', 'io'];
const ADAPTER_DIR = 'sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/';
const ADAPTER_FILES = ['SweetHome3DJSweetAdapter.java', 'SAXParserJSweetAdapter.java'];
const PKG_PREFIX = 'com.eteks.sweethome3d.';

// ---------------------------------------------------------------------------------------------------------------------------
// Java: types, members, parameter types
// ---------------------------------------------------------------------------------------------------------------------------

const PRIMITIVES = new Set(['byte', 'short', 'int', 'long', 'float', 'double', 'boolean', 'char', 'void']);
// java.lang types the core uses by simple name (implicitly imported)
const JAVA_LANG = new Set(['Object', 'String', 'Integer', 'Float', 'Long', 'Double', 'Short', 'Byte', 'Boolean', 'Character',
  'Number', 'Comparable', 'Runnable', 'Class', 'Thread', 'Exception', 'RuntimeException', 'Throwable', 'Error', 'Iterable',
  'CharSequence', 'StringBuilder', 'StringBuffer', 'Math', 'System', 'Cloneable', 'Enum', 'Void', 'Override', 'Deprecated',
  'SuppressWarnings', 'InterruptedException', 'IllegalArgumentException', 'IllegalStateException', 'NullPointerException',
  'UnsupportedOperationException', 'CloneNotSupportedException', 'InternalError', 'ClassCastException', 'AutoCloseable',
  'SecurityException', 'IndexOutOfBoundsException', 'NumberFormatException', 'ArithmeticException', 'OutOfMemoryError',
  'ClassLoader']);

const kids = (node, name) => (node && node.children && node.children[name]) || [];
const kid = (node, name) => kids(node, name)[0];
const textOf = (src, node) => src.slice(node.location.startOffset, node.location.endOffset + 1);

function tokens(node, out = []) {
  if (node.image !== undefined) out.push(node);
  else for (const list of Object.values(node.children)) for (const c of list) tokens(c, out);
  return out;
}

function firstToken(node) {
  return tokens(node).reduce((a, b) => (a === null || b.startOffset < a.startOffset ? b : a), null);
}

/** Erased form of a Java type text: annotations, generic arguments and spaces removed ("Map<K, V>" -> "Map"). */
function eraseTypeText(text) {
  let s = text.replace(/@[\w.]+(\([^)]*\))?/g, '');
  let out = '';
  let depth = 0;
  for (const ch of s) {
    if (ch === '<') depth++;
    else if (ch === '>') depth--;
    else if (depth === 0) out += ch;
  }
  return out.replace(/\s+/g, '').replace(/\bfinal\b/g, '');
}

/**
 * The type arguments of a Java type text, erased (`ObjectXMLExporter<Home>` -> `['Home']`, `Map<K, List<V>>` -> `['K', 'List']`):
 * those of its last group of top-level angle brackets, a wildcard as null; none when it has no type arguments.
 */
function typeArgumentTexts(text) {
  const t = text.replace(/@[\w.]+(\([^)]*\))?/g, '');
  const close = t.lastIndexOf('>');
  if (close < 0) return [];
  let depth = 0;
  let open = close;
  for (; open >= 0; open--) {
    if (t[open] === '>') depth++;
    else if (t[open] === '<' && --depth === 0) break;
  }
  const args = [];
  let arg = '';
  depth = 0;
  for (const ch of t.slice(open + 1, close)) {
    if (ch === '<') depth++;
    else if (ch === '>') depth--;
    if (ch === ',' && depth === 0) {
      args.push(arg);
      arg = '';
    } else {
      arg += ch;
    }
  }
  args.push(arg);
  return args.map((a) => (a.trim().startsWith('?') ? null : eraseTypeText(a)));
}

function modifiersOf(nodes) {
  const keywords = new Set();
  const annotations = [];
  for (const m of nodes) {
    const annotation = kid(m, 'annotation');
    if (annotation) {
      annotations.push(kids(kid(annotation, 'typeName'), 'Identifier').map((t) => t.image).join('.'));
    } else {
      for (const t of tokens(m)) keywords.add(t.image);
    }
  }
  return { keywords, annotations };
}

function accessOf(keywords, fallback) {
  if (keywords.has('public')) return 'public';
  if (keywords.has('protected')) return 'protected';
  if (keywords.has('private')) return 'private';
  return fallback;
}

/** 'annotation', 'javadoc' or null: how a declaration starting at `offset` is deprecated (javac sets the flag for both). */
function deprecationOf(src, comments, offset, annotations) {
  if (annotations.includes('Deprecated') || annotations.includes('java.lang.Deprecated')) return 'annotation';
  let end = offset;
  for (let i = comments.length - 1; i >= 0; i--) {
    const c = comments[i];
    if (c.endOffset >= end) continue;
    if (src.slice(c.endOffset + 1, end).trim() !== '') break;
    if (c.image.startsWith('/**')) return /@deprecated\b/.test(c.image) ? 'javadoc' : null;
    end = c.startOffset;
  }
  return null;
}

function typeParamsOf(src, node) {
  const list = kid(kid(node, 'typeParameters'), 'typeParameterList');
  return kids(list, 'typeParameter').map((p) => {
    const name = kid(kid(p, 'typeIdentifier'), 'Identifier').image;
    const bound = kid(p, 'typeBound');
    const boundType = bound ? kids(bound, 'classOrInterfaceType')[0] : null;
    return { name, bound: boundType ? eraseTypeText(textOf(src, boundType)) : null };
  });
}

const COLLECTIONS = new Set(['List', 'ArrayList', 'Collection', 'Set', 'LinkedList', 'java.util.List', 'java.util.ArrayList',
  'java.util.Collection', 'java.util.Set', 'java.util.LinkedList']);

/** The element type text of a collection type text (`List<? extends Wall>` -> `Wall`), or null. */
function elementTypeText(text) {
  const t = text.replace(/@[\w.]+(\([^)]*\))?/g, '').trim();
  const lt = t.indexOf('<');
  if (lt < 0 || !COLLECTIONS.has(t.slice(0, lt).replace(/\s+/g, ''))) return null;
  let depth = 0;
  let arg = '';
  for (const ch of t.slice(lt + 1)) {
    if (ch === '<') depth++;
    if (ch === '>' && depth-- === 0) break;
    if (ch === ',' && depth === 0) break;
    arg += ch;
  }
  arg = arg.trim().replace(/^\?\s*(extends\s+)?/, '');
  return arg && !arg.startsWith('super') ? eraseTypeText(arg) : null;
}

function paramsOf(src, declarator) {
  const list = kid(declarator, 'formalParameterList');
  return kids(list, 'formalParameter').map((p) => {
    const regular = kid(p, 'variableParaRegularParameter');
    if (regular) {
      const id = kid(regular, 'variableDeclaratorId');
      const dims = kid(id, 'dims') ? kids(kid(id, 'dims'), 'LSquare').length : 0;
      const text = textOf(src, kid(regular, 'unannType'));
      return { raw: eraseTypeText(text) + '[]'.repeat(dims), name: kid(id, 'Identifier').image, varargs: false, elem: dims ? null : elementTypeText(text) };
    }
    const varargs = kid(p, 'variableArityParameter');
    return { raw: eraseTypeText(textOf(src, kid(varargs, 'unannType'))) + '[]', name: kid(varargs, 'Identifier').image, varargs: true };
  });
}

/**
 * The types declared in one Java file, nested types included (anonymous and local classes are not): for each, its kind,
 * access, deprecation, raw supertypes and its constructors and methods (raw parameter types, access, deprecation, the line
 * of the name, and for a constructor the argument texts of its `this(...)` call).
 */
export function extractJava(src, path) {
  const cst = parseJavaSource(src);
  const comments = (cst.comments || []).slice().sort((a, b) => a.startOffset - b.startOffset);
  const unit = kid(cst, 'ordinaryCompilationUnit');
  const pkgNode = kid(unit, 'packageDeclaration');
  const pkg = pkgNode ? kids(pkgNode, 'Identifier').map((t) => t.image).join('.') : '';
  const imports = [];
  for (const imp of kids(unit, 'importDeclaration')) {
    const name = kid(imp, 'packageOrTypeName');
    if (!name) continue;
    const ids = kids(name, 'Identifier').map((t) => t.image).join('.');
    imports.push({ name: ids, onDemand: !!kid(imp, 'Star'), static: !!kid(imp, 'Static') });
  }
  const types = [];

  const memberRecord = (kind, name, nameToken, modifiers, params, typeParams, startOffset, defaultAccess) => ({
    kind, name, access: accessOf(modifiers.keywords, defaultAccess), static: modifiers.keywords.has('static'),
    deprecated: deprecationOf(src, comments, startOffset, modifiers.annotations), line: nameToken.startLine,
    params, typeParams, thisCall: null,
  });

  const visitType = (decl, modifierNodes, outer) => {
    // decl is normalClassDeclaration, enumDeclaration, normalInterfaceDeclaration or annotationInterfaceDeclaration
    const nameToken = kid(kid(decl, 'typeIdentifier'), 'Identifier');
    const simple = nameToken.image;
    const kind = decl.name === 'normalClassDeclaration' ? 'class' : decl.name === 'enumDeclaration' ? 'enum'
      : decl.name === 'normalInterfaceDeclaration' ? 'interface' : 'annotation';
    const modifiers = modifiersOf(modifierNodes);
    const outerIsInterface = outer && (outer.kind === 'interface' || outer.kind === 'annotation');
    const startOffset = modifierNodes.length ? Math.min(...modifierNodes.map((m) => m.location.startOffset)) : firstToken(decl).startOffset;
    const type = {
      qname: outer ? `${outer.qname}.${simple}` : (pkg ? `${pkg}.${simple}` : simple), simple, kind,
      access: accessOf(modifiers.keywords, outerIsInterface ? 'public' : 'package'), file: path, line: nameToken.startLine,
      deprecated: deprecationOf(src, comments, startOffset, modifiers.annotations),
      outer: outer ? outer.qname : null, typeParams: typeParamsOf(src, decl), superclass: null, superclassArgs: [], interfaces: [], members: [],
      fields: [],
      abstract: modifiers.keywords.has('abstract') || kind === 'interface',
    };
    types.push(type);
    if (kind === 'class') {
      const ext = kid(decl, 'classExtends');
      if (ext) {
        type.superclass = eraseTypeText(textOf(src, kid(ext, 'classType')));
        type.superclassArgs = typeArgumentTexts(textOf(src, kid(ext, 'classType')));
      }
      const impl = kid(decl, 'classImplements');
      if (impl) type.interfaces = kids(kid(impl, 'interfaceTypeList'), 'interfaceType').map((i) => eraseTypeText(textOf(src, i)));
    } else if (kind === 'enum') {
      const impl = kid(decl, 'classImplements');
      if (impl) type.interfaces = kids(kid(impl, 'interfaceTypeList'), 'interfaceType').map((i) => eraseTypeText(textOf(src, i)));
    } else if (kind === 'interface') {
      const ext = kid(decl, 'interfaceExtends');
      if (ext) type.interfaces = kids(kid(ext, 'interfaceTypeList'), 'interfaceType').map((i) => eraseTypeText(textOf(src, i)));
    }

    const memberDefault = kind === 'interface' || kind === 'annotation' ? 'public' : 'package';
    const classBodyDeclarations = kind === 'class' ? kids(kid(decl, 'classBody'), 'classBodyDeclaration')
      : kind === 'enum' ? kids(kid(kid(decl, 'enumBody'), 'enumBodyDeclarations'), 'classBodyDeclaration') : [];
    let hasConstructor = false;
    for (const body of classBodyDeclarations) {
      const ctor = kid(body, 'constructorDeclaration');
      if (ctor) {
        hasConstructor = true;
        const declarator = kid(ctor, 'constructorDeclarator');
        const ctorName = kid(kid(kid(declarator, 'simpleTypeName'), 'typeIdentifier'), 'Identifier');
        const mods = kids(ctor, 'constructorModifier');
        const m = memberRecord('constructor', simple, ctorName, modifiersOf(mods), paramsOf(src, declarator),
          typeParamsOf(src, declarator), ctor.location.startOffset, kind === 'enum' ? 'private' : 'package');
        const ctorBody = kid(ctor, 'constructorBody');
        m.hasBody = !!(kid(ctorBody, 'explicitConstructorInvocation') || kid(ctorBody, 'blockStatements'));
        const explicit = kid(ctorBody, 'explicitConstructorInvocation');
        const unqualified = explicit && kid(explicit, 'unqualifiedExplicitConstructorInvocation');
        if (unqualified && kid(unqualified, 'This')) {
          m.thisCall = kids(kid(unqualified, 'argumentList'), 'expression').map((e) => textOf(src, e));
        }
        type.members.push(m);
        continue;
      }
      const member = kid(body, 'classMemberDeclaration');
      if (!member) continue;
      const method = kid(member, 'methodDeclaration');
      if (method) {
        const header = kid(method, 'methodHeader');
        const declarator = kid(header, 'methodDeclarator');
        const mods = kids(method, 'methodModifier');
        const record = memberRecord('method', kid(declarator, 'Identifier').image, kid(declarator, 'Identifier'),
          modifiersOf(mods), paramsOf(src, declarator), typeParamsOf(src, header), method.location.startOffset, memberDefault);
        const result = kid(header, 'result');
        record.returns = kid(result, 'Void') ? 'void' : eraseTypeText(textOf(src, kid(result, 'unannType')));
        record.returnsElem = kid(result, 'Void') ? null : elementTypeText(textOf(src, kid(result, 'unannType')));
        type.members.push(record);
        continue;
      }
      const field = kid(member, 'fieldDeclaration');
      if (field) {
        const text = textOf(src, kid(field, 'unannType'));
        const raw = eraseTypeText(text);
        for (const d of kids(kid(field, 'variableDeclaratorList'), 'variableDeclarator')) {
          const id = kid(d, 'variableDeclaratorId');
          const dims = kid(id, 'dims') ? kids(kid(id, 'dims'), 'LSquare').length : 0;
          type.fields.push({ name: kid(id, 'Identifier').image, raw: raw + '[]'.repeat(dims), elem: dims ? null : elementTypeText(text),
            static: modifiersOf(kids(field, 'fieldModifier')).keywords.has('static') });
        }
        continue;
      }
      const nestedClass = kid(member, 'classDeclaration');
      if (nestedClass) visitClassDeclaration(nestedClass, type);
      const nestedInterface = kid(member, 'interfaceDeclaration');
      if (nestedInterface) visitInterfaceDeclaration(nestedInterface, type);
    }
    if (kind === 'interface') {
      for (const m of kids(kid(decl, 'interfaceBody'), 'interfaceMemberDeclaration')) {
        const method = kid(m, 'interfaceMethodDeclaration');
        if (method) {
          const header = kid(method, 'methodHeader');
          const declarator = kid(header, 'methodDeclarator');
          const mods = kids(method, 'interfaceMethodModifier');
          type.members.push(memberRecord('method', kid(declarator, 'Identifier').image, kid(declarator, 'Identifier'),
            modifiersOf(mods), paramsOf(src, declarator), typeParamsOf(src, header), method.location.startOffset, 'public'));
          continue;
        }
        const nestedClass = kid(m, 'classDeclaration');
        if (nestedClass) visitClassDeclaration(nestedClass, type);
        const nestedInterface = kid(m, 'interfaceDeclaration');
        if (nestedInterface) visitInterfaceDeclaration(nestedInterface, type);
      }
    }
    if (kind === 'class' && !hasConstructor) {
      type.members.unshift({ kind: 'constructor', name: simple, access: type.access, static: false, deprecated: null,
        line: type.line, params: [], typeParams: [], thisCall: null, implicit: true });
    }
    return type;
  };
  const visitClassDeclaration = (node, outer) => {
    const decl = kid(node, 'normalClassDeclaration') || kid(node, 'enumDeclaration');
    if (decl) visitType(decl, kids(node, 'classModifier'), outer);
  };
  const visitInterfaceDeclaration = (node, outer) => {
    const decl = kid(node, 'normalInterfaceDeclaration') || kid(node, 'annotationInterfaceDeclaration');
    if (decl) visitType(decl, kids(node, 'interfaceModifier'), outer);
  };
  for (const decl of kids(unit, 'typeDeclaration')) {
    const c = kid(decl, 'classDeclaration');
    if (c) visitClassDeclaration(c, null);
    const i = kid(decl, 'interfaceDeclaration');
    if (i) visitInterfaceDeclaration(i, null);
  }
  types.sort((a, b) => a.line - b.line);
  return { pkg, imports, types };
}

/** Resolves the raw supertypes and parameter types of the parsed files to qualified, erased names. */
function resolveTypes(parsed, extraTypes = []) {
  const index = new Map();
  for (const file of parsed) for (const t of file.types) index.set(t.qname, t);
  const known = new Set([...index.keys(), ...extraTypes]);
  const diagnostics = [];

  for (const file of parsed) {
    const single = new Map();
    const onDemand = [];
    for (const imp of file.imports) {
      if (imp.static) continue;
      if (imp.onDemand) onDemand.push(imp.name);
      else single.set(imp.name.slice(imp.name.lastIndexOf('.') + 1), imp.name);
    }
    const topLevel = new Map(file.types.filter((t) => !t.outer).map((t) => [t.simple, t.qname]));

    const memberTypeOf = (qname, simple, seen = new Set()) => {
      if (!qname || seen.has(qname)) return null;
      seen.add(qname);
      if (known.has(`${qname}.${simple}`)) return `${qname}.${simple}`;
      const t = index.get(qname);
      if (!t) return null;
      for (const sup of [t.superclassResolved, ...(t.interfacesResolved || [])]) {
        const found = memberTypeOf(sup, simple, seen);
        if (found) return found;
      }
      return null;
    };
    const lookupSimple = (simple, scope, inherited) => {
      for (let t = scope; t; t = t.outer ? index.get(t.outer) : null) {
        if (t.simple === simple) return t.qname;
        if (known.has(`${t.qname}.${simple}`)) return `${t.qname}.${simple}`;
        if (inherited) {
          const found = memberTypeOf(t.qname, simple);
          if (found) return found;
        }
      }
      if (topLevel.has(simple)) return topLevel.get(simple);
      if (single.has(simple)) return single.get(simple);
      if (known.has(`${file.pkg}.${simple}`)) return `${file.pkg}.${simple}`;
      for (const p of onDemand) if (known.has(`${p}.${simple}`)) return `${p}.${simple}`;
      if (JAVA_LANG.has(simple)) return `java.lang.${simple}`;
      return null;
    };
    const resolve = (raw, scope, typeParams, inherited) => {
      const dims = (raw.match(/\[\]/g) || []).length;
      const base = raw.replace(/\[\]/g, '');
      let out;
      if (PRIMITIVES.has(base)) out = base;
      else {
        const segments = base.split('.');
        const param = segments.length === 1 ? typeParams.find((p) => p.name === base) : null;
        if (param) out = param.bound ? resolve(param.bound, scope, typeParams, inherited) : 'java.lang.Object';
        else {
          const head = lookupSimple(segments[0], scope, inherited);
          if (head) out = [head, ...segments.slice(1)].join('.');
          else if (/^[a-z]/.test(segments[0])) out = base;
          else {
            diagnostics.push(`${file.types[0] ? file.types[0].file : '?'}: cannot resolve type ${raw} in ${scope.qname}`);
            out = base;
          }
        }
      }
      return out + '[]'.repeat(dims);
    };
    const typeParamsChain = (t) => {
      const out = [];
      for (let s = t; s; s = s.outer ? index.get(s.outer) : null) out.push(...s.typeParams);
      return out;
    };
    // supertypes first (no inherited member types: they are what is being resolved), outer types before nested ones
    for (const t of file.types) {
      const tp = typeParamsChain(t);
      // a nested type may extend a type nested in its outer type's superclass (WizardControllerStepState)
      t.superclassResolved = t.superclass ? resolve(t.superclass, t.outer ? index.get(t.outer) : t, tp, !!t.outer) : null;
      // its type arguments, for the methods it overrides through a bridge (auditTypeScript)
      t.superclassArgsResolved = t.superclassArgs.map((a) => (a == null ? null : resolve(a, t.outer ? index.get(t.outer) : t, tp, !!t.outer)));
      t.interfacesResolved = t.interfaces.map((i) => resolve(i, t.outer ? index.get(t.outer) : t, tp, !!t.outer));
    }
    file.resolve = (t, m) => m.params.map((p) => resolve(p.raw, t, [...m.typeParams, ...(m.static ? [] : typeParamsChain(t))], true));
    file.resolveOne = (t, m, raw) => resolve(raw, t, [...m.typeParams, ...(m.static ? [] : typeParamsChain(t))], true);
  }
  for (const file of parsed) {
    for (const t of file.types) {
      for (const m of t.members) {
        m.types = file.resolve(t, m);
        m.elemTypes = m.params.map((p) => (p.elem ? file.resolveOne(t, m, p.elem) : null));
        if (m.returns && m.returns !== 'void') m.returnType = file.resolveOne(t, m, m.returns);
        if (m.returnsElem) m.returnElem = file.resolveOne(t, m, m.returnsElem);
      }
      for (const f of t.fields) {
        f.type = file.resolveOne(t, { typeParams: [], static: f.static }, f.raw);
        if (f.elem) f.elemType = file.resolveOne(t, { typeParams: [], static: f.static }, f.elem);
      }
    }
  }
  return { index, diagnostics };
}

// ---------------------------------------------------------------------------------------------------------------------------
// The adapters' rules
// ---------------------------------------------------------------------------------------------------------------------------

/** The top-level arguments of the call whose `(` is at `open`, as source texts with their offsets. */
function callArguments(text, open) {
  const args = [];
  let depth = 0;
  let start = open + 1;
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' || ch === '\'') {
      for (i++; i < text.length && text[i] !== ch; i++) if (text[i] === '\\') i++;
    } else if (ch === '(' || ch === '{' || ch === '[') {
      depth++;
    } else if (ch === ')' || ch === '}' || ch === ']') {
      depth--;
      if (depth === 0) {
        args.push({ text: text.slice(start, i), offset: start });
        return { args, end: i };
      }
    } else if (ch === ',' && depth === 1) {
      args.push({ text: text.slice(start, i), offset: start });
      start = i + 1;
    }
  }
  throw new Error('unbalanced call at offset ' + open);
}

/** The value of a Java expression made of string literals joined by +, or null when it is something else. */
function javaString(expr) {
  const literals = expr.match(/"(?:[^"\\]|\\.)*"/g);
  if (!literals || expr.replace(/"(?:[^"\\]|\\.)*"/g, '').replace(/[\s+]/g, '') !== '') return null;
  return literals.map((l) => l.slice(1, -1).replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c === 't' ? '\t' : c))).join('');
}

/** The Java source with every comment replaced by spaces (newlines kept): same offsets, same lines. */
function blankComments(text) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' || ch === '\'') {
      let j = i + 1;
      for (; j < text.length && text[j] !== ch; j++) if (text[j] === '\\') j++;
      out += text.slice(i, j + 1);
      i = j;
    } else if (ch === '/' && text[i + 1] === '/') {
      let j = i;
      while (j < text.length && text[j] !== '\n') j++;
      out += ' '.repeat(j - i);
      i = j - 1;
    } else if (ch === '/' && text[i + 1] === '*') {
      const j = text.indexOf('*/', i + 2) + 2;
      out += text.slice(i, j).replace(/[^\n]/g, ' ');
      i = j - 1;
    } else out += ch;
  }
  return out;
}

const lineAt = (text, offset) => text.slice(0, offset).split('\n').length;

function blockEnd(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' || ch === '\'') {
      for (i++; i < text.length && text[i] !== ch; i++) if (text[i] === '\\') i++;
    } else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return i;
  }
  throw new Error('unbalanced block at offset ' + open);
}

function requireAnchor(adapter, snippet, from = 0) {
  const at = adapter.text.indexOf(snippet, from);
  if (at < 0) throw new Error(`${adapter.path}: the adapter no longer contains ${JSON.stringify(snippet)}; the rules of bin/lib/java-signatures.mjs must be reviewed`);
  return at;
}

/**
 * The rules of upstream's adapters that decide which Java members JSweet printed: the erase lists (outside the
 * SweetHome3DJSViewer-only branch, which is another build), the KeepUses list, the @Replace targets, and the programmatic
 * rules of its AnnotationManager and of substituteExecutable, each with the adapter line it comes from.
 */
export function parseAdapters(adapters) {
  const rules = { erased: [], keepUses: [], replaced: [], keepLists: {}, cite: {} };
  for (const original of adapters) {
    // comments blanked (offsets and lines kept), so that their text never reads as code or as a pattern
    const adapter = { path: original.path, text: blankComments(original.text) };
    const { text, path } = adapter;
    // the viewer-only branches: the block of each `if ("SweetHome3DJSViewer".equals(...)) {` statement
    const viewer = [];
    const viewerIf = /if \("SweetHome3DJSViewer"\.equals\(System\.getProperty\("transpilationTarget"\)\)\) \{/g;
    for (let m; (m = viewerIf.exec(text));) viewer.push([m.index, blockEnd(text, m.index + m[0].length - 1)]);
    const call = /addAnnotation\(/g;
    for (let m; (m = call.exec(text));) {
      const { args } = callArguments(text, m.index + m[0].length - 1);
      const inViewer = viewer.some(([a, b]) => m.index > a && m.index < b);
      const first = javaString(args[0].text);
      if (first === null) continue;
      const list = first === 'jsweet.lang.Erased' ? rules.erased : first === 'jsweet.lang.KeepUses' ? rules.keepUses
        : first.startsWith('@Replace(') ? rules.replaced : null;
      if (!list || inViewer) continue;
      for (const arg of args.slice(1)) {
        const pattern = javaString(arg.text);
        if (pattern === null) throw new Error(`${path}:${lineAt(text, arg.offset)}: not a string: ${arg.text.trim()}`);
        const lead = arg.text.length - arg.text.trimStart().length;
        list.push({ pattern, at: `${path}:${lineAt(text, arg.offset + lead)}` });
      }
    }
    if (!path.endsWith('SweetHome3DJSweetAdapter.java')) continue;
    const cite = (key, snippet, from) => {
      const at = requireAnchor(adapter, snippet, from);
      rules.cite[key] = `${path}:${lineAt(text, at)}`;
      return at;
    };
    cite('propertyEnum', 'element.getKind() == ElementKind.ENUM && element.getSimpleName().toString().endsWith("Property")');
    cite('deprecated', 'util().isDeprecated(element)');
    for (const cls of ['CatalogPieceOfFurniture', 'CatalogLight', 'CatalogDoorOrWindow']) {
      const at = cite(`keepList${cls}`, `.getQualifiedName().toString().equals("com.eteks.sweethome3d.model.${cls}")`);
      const end = text.indexOf('return Action.ADD;', at);
      const block = text.slice(at, end);
      const counts = [...block.matchAll(/c\.getParameters\(\)\.size\(\) != (\d+)\b(?!\s*\|\|)/g)].map((x) => Number(x[1]));
      const entry = { counts, privateKept: block.includes('!element.getModifiers().contains(Modifier.PRIVATE)') };
      const special = /\(c\.getParameters\(\)\.size\(\) != (\d+) \|\| types\(\)\.isSameType\(c\.getParameters\(\)\.get\((\d+)\)\.asType\(\), util\(\)\.getType\(boolean\.class\)\)\)/.exec(block);
      if (special) {
        entry.counts.push(Number(special[1]));
        entry.nonBooleanCount = Number(special[1]);
        entry.nonBooleanAt = Number(special[2]);
      }
      rules.keepLists[cls] = entry;
    }
    cite('homeControllerExecutables', 'executable.getEnclosingElement().toString().equals("com.eteks.sweethome3d.viewcontroller.HomeController")');
    const start = requireAnchor(adapter, 'case "newHomeFromExample":');
    const end = requireAnchor(adapter, 'print("public ")', start);
    const cases = [...text.slice(start, end).matchAll(/case "(\w+)":/g)].map((x) => x[1]);
    rules.homeController = {
      omittedWithParameters: cases.slice(0, cases.indexOf('save')),
      omittedUnlessPublic: cases.slice(0, cases.indexOf('saveAndCompress')),
      emptyBody: cases,
    };
    cite('functionListeners', 'executable.getSimpleName().toString().equals("addPropertyChangeListener")');
  }
  return rules;
}

/** A matcher for one JSweet annotation target: `*` within a name segment, `**` across segments, `(..)` any parameters. */
function patternMatcher(pattern) {
  const negative = pattern.startsWith('!');
  const body = negative ? pattern.slice(1) : pattern;
  const paren = body.indexOf('(');
  const namePart = paren < 0 ? body : body.slice(0, paren);
  const paramPart = paren < 0 ? null : body.slice(paren + 1, -1);
  const esc = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  const nameRe = new RegExp('^' + namePart.split('**').map((s) => s.split('*').map(esc).join('[^.]*')).join('.*') + '$');
  return {
    negative,
    test(element) {
      if ((paramPart === null) !== (element.params === null)) return false;
      if (!nameRe.test(element.name)) return false;
      if (paramPart === null || paramPart === '..' || paramPart === '**') return true;
      const expected = paramPart === '' ? [] : paramPart.split(',');
      return expected.length === element.params.length && expected.every((p, i) => p === '*' || p === element.params[i]);
    },
  };
}

function listRule(list, element) {
  const matchers = list.map((r) => ({ ...r, matcher: patternMatcher(r.pattern) }));
  if (matchers.some((r) => r.matcher.negative && r.matcher.test(element))) return null;
  return matchers.find((r) => !r.matcher.negative && r.matcher.test(element)) || null;
}

function typeAdapterStatus(type, index, rules) {
  if (type.outer) {
    const outer = index.get(type.outer);
    if (outer && outer.adapter !== 'kept') return 'erased(enclosing type erased)';
  }
  const listed = listRule(rules.erased, { name: type.qname, params: null });
  if (listed) return `erased(list "${listed.pattern}")`;
  if (type.kind === 'enum' && type.simple.endsWith('Property')) return 'erased(*Property enum)';
  if (type.deprecated === 'annotation') return 'erased(deprecated)';
  return 'kept';
}

function memberAdapterStatus(type, m, rules) {
  if (type.adapter !== 'kept') return 'erased(type erased)';
  const element = { name: `${type.qname}.${m.name}`, params: m.types };
  const listed = listRule(rules.erased, element);
  if (listed) {
    const keepUses = listRule(rules.keepUses, element);
    return `erased(list "${listed.pattern}"${keepUses ? ', uses kept' : ''})`;
  }
  // util().isDeprecated sees the @Deprecated annotation, not the Javadoc tag: the members of the core deprecated by the tag
  // alone are all in the TS (docs/AUDIT.md); the core has no @Deprecated annotation
  if (m.deprecated === 'annotation') return 'erased(deprecated)';
  if (m.kind === 'constructor' && type.outer === null && type.qname.startsWith('com.eteks.sweethome3d.model.')) {
    const keep = rules.keepLists[type.simple];
    if (keep && !(keep.privateKept && m.access === 'private')) {
      const n = m.params.length;
      const kept = keep.counts.includes(n) && !(n === keep.nonBooleanCount && m.types[keep.nonBooleanAt] === 'boolean');
      if (!kept) {
        const counts = keep.nonBooleanCount === undefined ? keep.counts.join(', ')
          : keep.counts.map((c) => (c === keep.nonBooleanCount ? `${c} (parameter ${keep.nonBooleanAt + 1} not boolean)` : c)).join(', ');
        return `erased(keep-list: ${type.simple} constructors of ${counts} parameters)`;
      }
    }
  }
  if (type.qname === 'com.eteks.sweethome3d.viewcontroller.HomeController' && m.kind === 'method' && rules.homeController) {
    const hc = rules.homeController;
    if (hc.emptyBody.includes(m.name)) {
      if (hc.omittedWithParameters.includes(m.name) && m.params.length > 0) return 'erased(substituteExecutable: HomeController I/O method with parameters)';
      if (hc.omittedUnlessPublic.includes(m.name) && m.access !== 'public') return 'erased(substituteExecutable: HomeController I/O method not public)';
      return 'replaced(substituteExecutable: empty body)';
    }
  }
  if (listRule(rules.replaced, element)) return 'replaced(@Replace)';
  if (type.qname === 'com.eteks.sweethome3d.model.HomeObject' && rules.cite.functionListeners
    && (m.name === 'addPropertyChangeListener' || m.name === 'removePropertyChangeListener')) {
    return 'replaced(substituteExecutable: function listeners)';
  }
  return 'kept';
}

// ---------------------------------------------------------------------------------------------------------------------------
// Inventory
// ---------------------------------------------------------------------------------------------------------------------------

const memberId = (m) => `${m.name}(${m.types.join(',')})`;

const NUMERIC = new Set(['byte', 'short', 'int', 'long', 'float', 'double', 'char']);
const WIDENING = { byte: 1, short: 2, char: 2, int: 3, long: 4, float: 5, double: 6 };

/** The static Java type of a `this(...)` argument, from its text, when it is plain enough to tell; null otherwise. */
function argumentJavaType(text, ctor) {
  const t = text.trim();
  if (t === 'null') return 'null';
  if (t === 'true' || t === 'false') return 'boolean';
  if (/^"/.test(t)) return 'java.lang.String';
  if (/^-?\d+[lL]$/.test(t)) return 'long';
  if (/^-?(\d+\.\d*|\.\d+|\d+)([eE][-+]?\d+)?[fF]$/.test(t)) return 'float';
  if (/^-?(\d+\.\d*|\.\d+)([eE][-+]?\d+)?[dD]?$/.test(t)) return 'double';
  if (/^-?\d+$/.test(t)) return 'int';
  const cast = /^\((\w+)\)\s*[\w.]+$/.exec(t);
  if (cast && PRIMITIVES.has(cast[1])) return cast[1];
  if (cast) return `cast:${cast[1]}`;
  const index = ctor.params.findIndex((p) => p.name === t);
  if (index >= 0) return ctor.types[index];
  const ternary = /^[^?]+\?\s*([^:]+):(.+)$/.exec(t);
  if (ternary) {
    const a = argumentJavaType(ternary[1], ctor);
    const b = argumentJavaType(ternary[2], ctor);
    if (a && b && NUMERIC.has(a) && NUMERIC.has(b)) return WIDENING[a] >= WIDENING[b] ? a : b;
    if (a && a !== 'null') return a;
    if (b && b !== 'null') return b;
  }
  return null;
}

function javaAssignable(argType, paramType, index) {
  if (argType === null) return true;
  if (argType.startsWith('cast:')) return paramType === argType.slice(5) || paramType.endsWith('.' + argType.slice(5));
  if (argType === 'null') return !PRIMITIVES.has(paramType);
  if (argType === paramType) return true;
  if (NUMERIC.has(argType) && NUMERIC.has(paramType)) return WIDENING[argType] <= WIDENING[paramType] && argType !== 'char';
  const boxes = { int: 'java.lang.Integer', float: 'java.lang.Float', long: 'java.lang.Long', double: 'java.lang.Double',
    boolean: 'java.lang.Boolean', short: 'java.lang.Short', byte: 'java.lang.Byte', char: 'java.lang.Character' };
  if (boxes[argType] === paramType || paramType === 'java.lang.Object') return true;
  if (PRIMITIVES.has(argType) || PRIMITIVES.has(paramType)) return false;
  return isJavaSubtype(argType, paramType, index);
}

function isJavaSubtype(a, b, index, seen = new Set()) {
  if (a === b) return true;
  if (b === 'java.lang.Object') return true;
  if (seen.has(a)) return false;
  seen.add(a);
  const t = index.get(a);
  if (!t) return false;
  return [t.superclassResolved, ...t.interfacesResolved].some((s) => s && isJavaSubtype(s, b, index, seen));
}

/** The constructor a `this(...)` call of `ctor` invokes (Java overload resolution, enough for the core), or null. */
function thisTarget(type, ctor, index) {
  const argTypes = ctor.thisCall.map((a) => argumentJavaType(a, ctor));
  const candidates = type.members.filter((m) => m.kind === 'constructor' && m !== ctor && m.params.length === ctor.thisCall.length
    && m.types.every((p, i) => javaAssignable(argTypes[i], p, index)));
  if (candidates.length <= 1) return candidates[0] || null;
  // the most specific: one whose parameter types are all assignable to every other candidate's
  const specific = candidates.filter((c) => candidates.every((o) => o === c || c.types.every((p, i) => javaAssignable(p, o.types[i], index))));
  return specific.length === 1 ? specific[0] : null;
}

/**
 * The inventory of the core's Java signatures with the adapter's verdict on each. `java` lists the Java files ({path, text});
 * `adapters` upstream's adapters; `extraTypes` qualified names of other known types (to resolve simple names).
 */
export function buildInventory({ java, adapters, extraTypes = [] }) {
  const parsed = java.map(({ path, text }) => extractJava(text, path));
  const { index, diagnostics } = resolveTypes(parsed, extraTypes);
  const rules = parseAdapters(adapters);
  const types = parsed.flatMap((f) => f.types);
  // outer types are visited before nested ones (extractJava sorts by line, an outer type starts first)
  for (const t of types) t.adapter = typeAdapterStatus(t, index, rules);
  for (const t of types) for (const m of t.members) m.adapter = memberAdapterStatus(t, m, rules);

  // hierarchy: ancestors within the parsed types, descendants
  const ancestors = new Map();
  const ancestorsOf = (q) => {
    if (ancestors.has(q)) return ancestors.get(q);
    ancestors.set(q, []);
    const t = index.get(q);
    const out = [];
    for (const s of t ? [t.superclassResolved, ...t.interfacesResolved] : []) {
      if (s && index.has(s) && !out.includes(s)) {
        out.push(s);
        for (const a of ancestorsOf(s)) if (!out.includes(a)) out.push(a);
      }
    }
    ancestors.set(q, out);
    return out;
  };
  const descendants = new Map(types.map((t) => [t.qname, []]));
  for (const t of types) for (const a of ancestorsOf(t.qname)) descendants.get(a).push(t.qname);
  // overloaded(D, n): two or more parameter lists for n among D (private ones included) and D's ancestors (non-private)
  const overloaded = (q, name) => {
    const sigs = new Set();
    const own = index.get(q);
    for (const m of own.members) if (m.kind === 'method' && m.name === name) sigs.add(m.types.join(','));
    for (const a of ancestorsOf(q)) {
      for (const m of index.get(a).members) if (m.kind === 'method' && m.name === name && m.access !== 'private') sigs.add(m.types.join(','));
    }
    return sigs.size >= 2;
  };

  // kept constructors whose this(...) chain reaches an erased one: JSweet printed no body for them (auditTypeScript checks
  // the TS branch, which a later fix may have restored)
  const predicted = [];
  const classes = [];
  for (const t of types) {
    const members = [];
    for (const m of t.members) {
      if (m.access === 'private') continue;
      const wave1 = m.kind === 'constructor' || [t.qname, ...descendants.get(t.qname)].some((d) => overloaded(d, m.name));
      const entry = {
        id: memberId(m), kind: m.kind, access: m.access, ...(m.static ? { static: true } : {}),
        ...(m.implicit ? { implicit: true } : {}), ...(m.deprecated ? { deprecated: m.deprecated } : {}), line: m.line,
        adapter: m.adapter, scope: wave1 ? 'wave1' : 'later',
      };
      if (m.kind === 'constructor' && m.thisCall) {
        // follow the this(...) chain: JSweet inlines each delegated constructor; an erased one prints nothing
        const chain = [];
        let current = m;
        const seen = new Set([m]);
        while (current && current.thisCall) {
          const target = thisTarget(t, current, index);
          if (!target) {
            diagnostics.push(`${t.file}:${current.line}: cannot resolve this(${current.thisCall.join(', ')})`);
            chain.push('?');
            break;
          }
          chain.push(memberId(target));
          if (target.adapter.startsWith('erased') && m.adapter === 'kept') {
            predicted.push({ kind: 'body-lost', member: `${t.qname}#${memberId(m)}`, at: `${JAVA_ROOT}${t.file.slice(JAVA_ROOT.length)}:${m.line}`,
              detail: `kept, but its this(...) chain reaches ${memberId(target)}, ${target.adapter}: JSweet inlines the chain and prints nothing for an erased constructor` });
            break;
          }
          if (seen.has(target)) break;
          seen.add(target);
          current = target;
        }
        entry.delegatesTo = chain;
      }
      members.push(entry);
    }
    classes.push({
      java: t.qname, kind: t.kind, file: t.file, line: t.line,
      ...(t.superclassResolved ? { extends: t.superclassResolved } : {}),
      ...(t.interfacesResolved.length ? { implements: t.interfacesResolved } : {}),
      adapter: t.adapter, members,
    });
  }
  return { classes, predicted, diagnostics, rules, index, ancestorsOf, descendants };
}

// ---------------------------------------------------------------------------------------------------------------------------
// TypeScript: the dispatchers, and an abstract evaluation of their tests
// ---------------------------------------------------------------------------------------------------------------------------

// Three-valued logic: YES, NO, MAYBE
const YES = 'yes';
const NO = 'no';
const MAYBE = 'maybe';
const and = (a, b) => (a === NO || b === NO ? NO : a === YES && b === YES ? YES : MAYBE);
const or = (a, b) => (a === YES || b === YES ? YES : a === NO && b === NO ? NO : MAYBE);
const not = (a) => (a === YES ? NO : a === NO ? YES : MAYBE);

// Abstract values: { k: 'undefined' | 'null' | 'number' | 'string' | 'boolean' | 'function' | 'array' | 'object' | 'nonnull'
//   | 'unknown', cls?: Java qname or foreign name, iface?: Java qname (an interface type), elem?: value, empty?: true,
//   union?: [values] }
const V = {
  unknown: { k: 'unknown' }, undef: { k: 'undefined' }, nul: { k: 'null' }, number: { k: 'number' }, string: { k: 'string' },
  boolean: { k: 'boolean' }, nonnull: { k: 'nonnull' }, fn: { k: 'function' },
};

const javaPackageOfTs = (path) => {
  const m = /sh3djs\/src\/core\/(model|viewcontroller|io)\//.exec(path);
  return m ? PKG_PREFIX + m[1] : null;
};

function unwrap(e) {
  while (ts.isParenthesizedExpression(e) || ts.isTypeAssertionExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e)) e = e.expression;
  return e;
}

/**
 * The parameter a subject expression designates (`p`, `p[0]`, `args[3]`, ...) as a path, or null: the parameter and the
 * indices read from it, in order.
 */
function subjectPath(e, params) {
  e = unwrap(e);
  if (ts.isIdentifier(e) && params.includes(e.text)) return { param: e.text, indices: [] };
  if (ts.isElementAccessExpression(e) && ts.isNumericLiteral(unwrap(e.argumentExpression))) {
    const inner = subjectPath(e.expression, params);
    return inner ? { param: inner.param, indices: [...inner.indices, Number(unwrap(e.argumentExpression).text)] } : null;
  }
  return null;
}

/**
 * The value a path designates: an index of the arguments a rest parameter holds (`items`) reads that argument (undefined past
 * the last one); `[0]` of any other array its element; another index of another value is unknown.
 */
function valueAt(env, path) {
  let v = env[path.param] || V.undef;
  for (const i of path.indices) v = v.items ? (i < v.items.length ? v.items[i] : V.undef) : i === 0 ? elementOf(v) : V.unknown;
  return v;
}

function elementOf(v) {
  if (v.union) return { k: 'unknown', union: v.union.map(elementOf) };
  if (v.k === 'array') return v.elem || V.unknown;
  return V.unknown;
}

function overUnion(v, f) {
  if (v.union) {
    const results = v.union.map((u) => overUnion(u, f));
    return results.every((r) => r === YES) ? YES : results.every((r) => r === NO) ? NO : MAYBE;
  }
  return f(v);
}

/** How deep static type guards may call each other in a chain test before the test is left undecided (as dispatch's 8). */
const MAX_GUARD_DEPTH = 8;

/**
 * Evaluates a dispatcher test (an expression over the parameters) for abstract argument values: YES, NO or MAYBE.
 * `world` answers class questions: isSubclass(a, b), implementsIface(cls, q), resolveClass(text).
 */
function evaluate(expr, env, params, world) {
  const e = unwrap(expr);
  if (ts.isBinaryExpression(e)) {
    const op = e.operatorToken.kind;
    if (op === ts.SyntaxKind.AmpersandAmpersandToken) {
      const left = evaluate(e.left, env, params, world);
      return left === NO ? NO : and(left, evaluate(e.right, env, params, world));
    }
    if (op === ts.SyntaxKind.BarBarToken) {
      const left = evaluate(e.left, env, params, world);
      return left === YES ? YES : or(left, evaluate(e.right, env, params, world));
    }
    const argc = argumentsLengthTest(e, env, params);
    if (argc !== null) return argc;
    const strictEq = op === ts.SyntaxKind.EqualsEqualsEqualsToken;
    const strictNe = op === ts.SyntaxKind.ExclamationEqualsEqualsToken;
    const looseEq = op === ts.SyntaxKind.EqualsEqualsToken;
    const looseNe = op === ts.SyntaxKind.ExclamationEqualsToken;
    if (strictEq || strictNe || looseEq || looseNe) {
      const negate = strictNe || looseNe;
      const loose = looseEq || looseNe;
      let [a, b] = [unwrap(e.left), unwrap(e.right)];
      const isNullish = (x) => x.kind === ts.SyntaxKind.NullKeyword || (ts.isIdentifier(x) && x.text === 'undefined');
      if (isNullish(a)) [a, b] = [b, a];
      // typeof p === 'number'
      if (ts.isTypeOfExpression(a) && ts.isStringLiteral(b)) {
        const path = subjectPath(a.expression, params);
        if (!path) return MAYBE;
        const r = overUnion(valueAt(env, path), (v) => typeofIs(v, b.text));
        return negate ? not(r) : r;
      }
      // E[p] !== undefined, E a TS enum of the core: p is one of E's values (a TS enum maps each value back to its name)
      if (isNullish(b) && ts.isElementAccessExpression(a)) {
        const path = subjectPath(a.argumentExpression, params);
        const q = path ? world.resolveClass(unwrap(a.expression).getText()) : null;
        if (q && world.isCoreEnum(q)) {
          const r = overUnion(valueAt(env, path), (v) => enumValueIs(v, q));
          // E[p] is a string or undefined, never null: `== null` and `=== undefined` alike say it is not a value
          return negate ? r : not(r);
        }
      }
      if (isNullish(b)) {
        const which = b.kind === ts.SyntaxKind.NullKeyword ? 'null' : 'undefined';
        const path = subjectPath(a, params);
        let r;
        if (path) r = overUnion(valueAt(env, path), (v) => nullishIs(v, which, loose));
        else r = derivedNullish(a, env, params, world, which, loose);
        return negate ? not(r) : r;
      }
      // p.length == 0
      if (ts.isPropertyAccessExpression(a) && a.name.text === 'length' && ts.isNumericLiteral(b) && b.text === '0') {
        const path = subjectPath(a.expression, params);
        if (!path) return MAYBE;
        const r = overUnion(valueAt(env, path), (v) => (v.k === 'array' && v.empty ? YES : MAYBE));
        return negate ? not(r) : r;
      }
      return MAYBE;
    }
    if (op === ts.SyntaxKind.InstanceOfKeyword) {
      const path = subjectPath(e.left, params);
      if (!path) return MAYBE;
      const target = unwrap(e.right).getText();
      return overUnion(valueAt(env, path), (v) => instanceOfIs(v, target, world));
    }
    if (op === ts.SyntaxKind.GreaterThanEqualsToken) {
      // p.constructor["__interfaces"].indexOf("q") >= 0, p["__classes"].indexOf("q") >= 0
      const call = unwrap(e.left);
      if (ts.isCallExpression(call) && ts.isPropertyAccessExpression(call.expression) && call.expression.name.text === 'indexOf'
        && call.arguments.length === 1 && ts.isStringLiteral(call.arguments[0])) {
        const q = call.arguments[0].text;
        const holder = unwrap(call.expression.expression);
        if (ts.isElementAccessExpression(holder) && ts.isStringLiteral(holder.argumentExpression)) {
          const prop = holder.argumentExpression.text;
          const base = unwrap(holder.expression);
          if (prop === '__interfaces' && ts.isPropertyAccessExpression(base) && base.name.text === 'constructor') {
            const path = subjectPath(base.expression, params);
            if (path) return overUnion(valueAt(env, path), (v) => interfaceIs(v, q, world));
          }
          if (prop === '__classes') return MAYBE;
        }
      }
      return MAYBE;
    }
    return MAYBE;
  }
  if (ts.isPrefixUnaryExpression(e) && e.operator === ts.SyntaxKind.ExclamationToken) return not(evaluate(e.operand, env, params, world));
  if (e.kind === ts.SyntaxKind.TrueKeyword) return YES;
  if (e.kind === ts.SyntaxKind.FalseKeyword) return NO;
  // `C.isShape(p)`: a static type guard of a core class (world.typeGuardOf), whose one statement `return <test>;` is evaluated
  // with its own parameter bound to the value of p; a guard that calls guards more than MAX_GUARD_DEPTH deep (one calling
  // itself) cannot be decided
  if (ts.isCallExpression(e) && e.arguments.length === 1 && world.typeGuardOf) {
    const depth = env['#guardDepth'] || 0;
    const guard = world.typeGuardOf(e);
    const path = guard ? subjectPath(e.arguments[0], params) : null;
    if (path && depth >= MAX_GUARD_DEPTH) return MAYBE;
    if (path) return evaluate(guard.test, { [guard.param]: valueAt(env, path), '#guardDepth': depth + 1 }, [guard.param], world);
  }
  return MAYBE;
}

/**
 * `arguments.length <op> N` (or `N <op> arguments.length`) for a form-2 chain, whose environment holds the argument count
 * (`#argc`), and `args.length <op> N` for a rest parameter `args`, whose value holds the arguments it takes (`items`); null for
 * any other expression, or when the count is not known (a JSweet dispatcher's environment).
 */
function argumentsLengthTest(e, env, params) {
  const countOf = (x) => {
    if (!ts.isPropertyAccessExpression(x) || x.name.text !== 'length' || !ts.isIdentifier(x.expression)) return undefined;
    const name = x.expression.text;
    if (name === 'arguments') return env['#argc'];
    return params.includes(name) && env[name] && env[name].items ? env[name].items.length : undefined;
  };
  let [a, b] = [unwrap(e.left), unwrap(e.right)];
  let op = e.operatorToken.kind;
  const K = ts.SyntaxKind;
  const mirror = { [K.LessThanToken]: K.GreaterThanToken, [K.GreaterThanToken]: K.LessThanToken,
    [K.LessThanEqualsToken]: K.GreaterThanEqualsToken, [K.GreaterThanEqualsToken]: K.LessThanEqualsToken };
  if (countOf(b) !== undefined && ts.isNumericLiteral(a)) { [a, b] = [b, a]; op = mirror[op] || op; }
  const n = countOf(a);
  if (n === undefined || !ts.isNumericLiteral(b)) return null;
  const v = Number(b.text);
  const holds = {
    [K.EqualsEqualsEqualsToken]: n === v, [K.EqualsEqualsToken]: n === v, [K.ExclamationEqualsEqualsToken]: n !== v,
    [K.ExclamationEqualsToken]: n !== v, [K.LessThanToken]: n < v, [K.LessThanEqualsToken]: n <= v, [K.GreaterThanToken]: n > v,
    [K.GreaterThanEqualsToken]: n >= v,
  }[op];
  return holds === undefined ? null : holds ? YES : NO;
}

/**
 * Evaluates a whole branch test: a conjunction of clauses, each about one parameter in JSweet's output. A clause whose
 * parameter may be one of several kinds (a union) is evaluated for each kind on its own: `typeof p === 'string' ||
 * p === null` holds for every member of string | null, which evaluating the two tests separately cannot see.
 */
function evaluateTest(test, env, params, world) {
  const conjuncts = [];
  const flat = (e) => {
    e = unwrap(e);
    if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) { flat(e.left); flat(e.right); } else conjuncts.push(e);
  };
  flat(test);
  let result = YES;
  for (const c of conjuncts) {
    const mentioned = new Set();
    const visit = (n) => { if (ts.isIdentifier(n) && params.includes(n.text)) mentioned.add(n.text); ts.forEachChild(n, visit); };
    visit(c);
    const unions = [...mentioned].filter((p) => env[p] && env[p].union && env[p].k === 'unknown');
    let r;
    if (unions.length === 1) {
      const results = env[unions[0]].union.map((member) => evaluate(c, { ...env, [unions[0]]: member }, params, world));
      r = results.every((x) => x === YES) ? YES : results.every((x) => x === NO) ? NO : MAYBE;
    } else r = evaluate(c, env, params, world);
    result = and(result, r);
    if (result === NO) return NO;
  }
  return result;
}

function typeofIs(v, name) {
  switch (v.k) {
    case 'unknown': case 'nonnull': return MAYBE;
    case 'undefined': return name === 'undefined' ? YES : NO;
    case 'null': case 'array': return name === 'object' ? YES : NO;
    case 'object': return name === 'object' ? (v.cls === 'java.lang.Object' ? MAYBE : YES) : (v.cls === 'java.lang.Object' ? MAYBE : NO);
    default: return v.k === name ? YES : NO;
  }
}

function nullishIs(v, which, loose) {
  if (v.k === 'unknown') return MAYBE;
  if (loose) return v.k === 'null' || v.k === 'undefined' ? YES : NO;
  return v.k === which ? YES : NO;
}

/**
 * Whether `p.constructor` or `p.constructor["__interfaces"]` is `which` ('null' or 'undefined'; `loose`: `==`, either),
 * decided on the value when it can be: a value's constructor is a function, never null or undefined; `__interfaces` is
 * the array JSweet sets on a class implementing interfaces, undefined otherwise (never null).
 */
function derivedNullish(a, env, params, world, which, loose) {
  // the answer when the property is undefined
  const whenUndefined = loose || which === 'undefined' ? YES : NO;
  if (ts.isPropertyAccessExpression(a) && a.name.text === 'constructor') {
    const path = subjectPath(a.expression, params);
    if (!path) return MAYBE;
    return overUnion(valueAt(env, path), (v) => (v.k === 'unknown' ? MAYBE : v.k === 'null' || v.k === 'undefined' ? MAYBE : NO));
  }
  if (ts.isElementAccessExpression(a) && ts.isStringLiteral(a.argumentExpression) && a.argumentExpression.text === '__interfaces') {
    const base = unwrap(a.expression);
    if (ts.isPropertyAccessExpression(base) && base.name.text === 'constructor') {
      const path = subjectPath(base.expression, params);
      if (!path) return MAYBE;
      return overUnion(valueAt(env, path), (v) => {
        if (v.k === 'object' && v.cls && world.isCoreClass(v.cls)) return world.interfacesOf(v.cls).length ? NO : whenUndefined;
        if (v.k === 'object' && v.iface) return NO;
        if (['number', 'string', 'boolean', 'array', 'function'].includes(v.k)) return whenUndefined;
        return MAYBE;
      });
    }
  }
  return MAYBE;
}

/**
 * Whether the abstract value is one of the values of the core enum `q`: a value of that enum is; a plain number or another
 * enum's value may be (JSweet's enums are numbers 0, 1, ...); a string may be (`E["CENTER"]` is defined); null, undefined and
 * booleans are not.
 */
function enumValueIs(v, q) {
  if (v.k === 'number') return v.enum === q ? YES : MAYBE;
  if (['null', 'undefined', 'boolean'].includes(v.k)) return NO;
  return MAYBE;
}

function instanceOfIs(v, target, world) {
  if (['undefined', 'null', 'number', 'string', 'boolean'].includes(v.k)) return NO;
  if (v.k === 'unknown' || v.k === 'nonnull') return MAYBE;
  if (target === 'Array') return v.k === 'array' ? YES : v.k === 'object' && v.cls === 'java.lang.Object' ? MAYBE : NO;
  if (target === 'Object') return YES;
  if (v.k === 'array' || v.k === 'function') return NO;
  const q = world.resolveClass(target);
  if (v.iface) {
    if (q && world.isCoreClass(q)) return world.implementsIface(q, v.iface) || world.anySubclassImplements(q, v.iface) ? MAYBE : NO;
    return MAYBE;
  }
  if (!v.cls || v.cls === 'java.lang.Object') return MAYBE;
  // a library class is named by its TS name in the guard (`instanceof GeomPath2D`) and by its Java name in a Java argument (TS_NAMES)
  if (!q) { const named = world.javaName(target); return [target, named].some((n) => v.cls === n || v.cls.endsWith('.' + n)) ? YES : MAYBE; }
  if (!world.isCoreClass(v.cls) || !world.isCoreClass(q)) {
    if (v.cls === q) return YES;
    // a class the TS does not define (UserPreferences, written in JS): the Java hierarchy decides when it knows both
    if (world.javaClass(v.cls) && world.javaClass(q)) return world.javaSubtype(v.cls, q) ? YES : world.javaSubtype(q, v.cls) ? MAYBE : NO;
    return MAYBE;
  }
  if (world.isSubclass(v.cls, q)) return YES;
  if (world.isSubclass(q, v.cls)) return MAYBE;
  return NO;
}

function interfaceIs(v, q, world) {
  if (['undefined', 'null', 'number', 'string', 'boolean', 'array', 'function'].includes(v.k)) return NO;
  if (v.k !== 'object') return MAYBE;
  if (v.iface) return world.ifaceExtends(v.iface, q) ? YES : MAYBE;
  if (!v.cls || !world.isCoreClass(v.cls)) return MAYBE;
  if (world.implementsIface(v.cls, q)) return YES;
  return world.anySubclassImplements(v.cls, q) ? MAYBE : NO;
}

/** The abstract value of an argument of Java type `type` (what a Java caller of that shape passes). */
function javaValue(type, inventory, elem = null) {
  if (type.endsWith('[]')) return { k: 'array', elem: javaValue(type.slice(0, -2), inventory) };
  if (elem && ['java.util.List', 'java.util.ArrayList', 'java.util.Collection', 'java.util.Set', 'java.util.LinkedList'].includes(type)) {
    return { k: 'array', elem: javaValue(elem, inventory) };
  }
  switch (type) {
    case 'byte': case 'short': case 'int': case 'long': case 'float': case 'double':
    case 'java.lang.Byte': case 'java.lang.Short': case 'java.lang.Integer': case 'java.lang.Long': case 'java.lang.Float':
    case 'java.lang.Double': case 'java.lang.Number':
      return V.number;
    case 'boolean': case 'java.lang.Boolean': return V.boolean;
    case 'char': case 'java.lang.Character': case 'java.lang.String': case 'java.net.URL': case 'java.text.Format': case 'java.lang.CharSequence':
      return V.string;
    case 'java.util.List': case 'java.util.ArrayList': case 'java.util.Collection': case 'java.util.Set':
      return { k: 'array', elem: V.unknown };
    case 'java.lang.Object': return { k: 'object', cls: 'java.lang.Object' };
    // the adapter's type mappings (SweetHome3DJSweetAdapter.java, addTypeMapping)
    case 'java.math.BigDecimal': return { k: 'object', cls: 'java.math.BigDecimal' };
    // Java exceptions are JS Errors (RecorderException extends Error; the Errors bridges)
    case 'java.lang.Throwable': case 'java.lang.Exception': return { k: 'object', cls: 'Error' };
    case 'java.io.OutputStream': return { k: 'object', cls: 'StringWriter' };
    default: break;
  }
  const t = inventory.index.get(type);
  if (t) {
    // an enum is a number in JSweet's output, a *Property enum a string; an erased one (LengthUnit) is a JS object
    if (t.kind === 'enum' && t.adapter === 'kept') return t.simple.endsWith('Property') ? V.string : { k: 'number', enum: type };
    if (t.kind === 'enum') return t.simple.endsWith('Property') ? V.string : { k: 'object', cls: type };
    if (t.kind === 'interface') return { k: 'object', iface: type };
    return { k: 'object', cls: type };
  }
  return { k: 'object', cls: type };
}

function mangledName(name, types) {
  // JSweet names the parameterless overload `name$`
  if (!types.length) return name + '$';
  return name + types.map((t) => '$' + t.replace(/\[\]/g, '_A').replace(/\./g, '_')).join('');
}

/** The dispatch chain (`if` ... `else throw new Error('invalid overload')`) of a function body, or null; also used by bin/lib/set-aside.mjs. */
export function dispatcherOf(body) {
  if (!body) return null;
  for (const statement of body.statements) {
    if (!ts.isIfStatement(statement)) continue;
    const branches = [];
    let s = statement;
    while (s && ts.isIfStatement(s)) {
      branches.push({ test: s.expression, body: s.thenStatement });
      s = s.elseStatement;
    }
    if (s && ts.isThrowStatement(s) && /invalid overload/.test(s.getText())) return branches;
  }
  return null;
}

/**
 * The hand-written dispatch chain of a refactored overload family (form 2, docs/AUDIT.md "Refactored overload families"): the
 * `if` / `else if` / `else` chain the body starts with, its last branch a plain `else` (test null), or null. Recognised only in
 * a function that has TypeScript overload signatures; never a JSweet chain (`dispatcherOf`, which the set-aside checker uses).
 * Locals declared without a value may come first (`let piece: PieceOfFurniture;`, which the branches assign for after the chain):
 * they cannot change what the chain's tests answer.
 */
function formTwoChainOf(body) {
  const statements = body ? body.statements : [];
  let start = 0;
  while (start < statements.length && ts.isVariableStatement(statements[start])
      && statements[start].declarationList.declarations.every((d) => !d.initializer)) start++;
  const first = start < statements.length ? statements[start] : null;
  if (!first || !ts.isIfStatement(first)) return null;
  const branches = [];
  let s = first;
  while (s && ts.isIfStatement(s)) {
    branches.push({ test: s.expression, body: s.thenStatement });
    s = s.elseStatement;
  }
  if (!s || (ts.isThrowStatement(s) && /invalid overload/.test(s.getText()))) return null;
  branches.push({ test: null, body: s });
  return branches;
}

/** The `@java <Java signature>` tags of a declaration's TSDoc: [{text, node}], the text as written after the tag. */
function javaTagsOf(node) {
  return ts.getJSDocTags(node).filter((t) => t.tagName.text === 'java')
    .map((t) => ({ text: (ts.getTextOfJSDocComment(t.comment) || '').trim(), node: t }));
}

/** The call a method dispatcher's branch hands over to: `this.m$sig(...)`, `super.m(...)`, `Class.m$sig(...)`. */
function branchTarget(body) {
  let found = null;
  const visit = (n) => {
    if (found) return;
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)) {
      const recv = n.expression.expression;
      if (recv.kind === ts.SyntaxKind.ThisKeyword || recv.kind === ts.SyntaxKind.SuperKeyword || ts.isIdentifier(recv)) {
        found = { via: recv.kind === ts.SyntaxKind.SuperKeyword ? 'super' : recv.kind === ts.SyntaxKind.ThisKeyword ? 'this' : 'static',
          name: n.expression.name.text, node: n };
        return;
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(body);
  return found;
}

/**
 * True when a constructor branch does nothing but read its arguments into locals and give the fields their defaults
 * (`if (this.f === undefined) { this.f = ...; }`): what JSweet printed when the constructor's this(...) chain ran into an
 * erased constructor (the body of the chain was never printed).
 */
function isHollow(block) {
  const statements = ts.isBlock(block) ? block.statements : [block];
  return statements.every((st) => {
    if (ts.isVariableStatement(st)) return true;
    if (ts.isIfStatement(st) && !st.elseStatement) {
      const test = unwrap(st.expression);
      return ts.isBinaryExpression(test) && ts.isPropertyAccessExpression(test.left) && test.left.expression.kind === ts.SyntaxKind.ThisKeyword
        && ts.isIdentifier(test.right) && test.right.text === 'undefined';
    }
    if (ts.isBlock(st)) return isHollow(st);
    return false;
  });
}

/** Code text without comments and without the spaces the tokens do not need (`new Base( 1 )` -> `new Base(1)`). */
export function normalizeCode(text) {
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, true, ts.LanguageVariant.Standard, text);
  let out = '';
  let previousWord = false;
  for (let t = scanner.scan(); t !== ts.SyntaxKind.EndOfFileToken; t = scanner.scan()) {
    const token = scanner.getTokenText();
    const word = /^[\w$]/.test(token);
    if (word && previousWord) out += ' ';
    out += token;
    previousWord = /[\w$]$/.test(token);
  }
  return out;
}

/** The innermost named function around a node: `Class.method`, `Class.constructor`, `X.prototype.m`, `f`; `<top>` outside. */
function enclosingFunctionName(node) {
  for (let p = node.parent; p; p = p.parent) {
    if ((ts.isMethodDeclaration(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p) || ts.isConstructorDeclaration(p)) && p.parent) {
      const owner = (ts.isClassDeclaration(p.parent) || ts.isClassExpression(p.parent)) && p.parent.name ? tsQualifiedName(p.parent) : null;
      const name = ts.isConstructorDeclaration(p) ? 'constructor' : p.name.getText();
      return owner ? `${owner}.${name}` : name;
    }
    if (ts.isFunctionDeclaration(p) && p.name) return p.name.text;
    if ((ts.isFunctionExpression(p) || ts.isArrowFunction(p)) && p.parent) {
      if (ts.isFunctionExpression(p) && p.name) return p.name.text;
      const holder = p.parent;
      if (ts.isBinaryExpression(holder) && holder.operatorToken.kind === ts.SyntaxKind.EqualsToken && holder.right === p) return normalizeCode(holder.left.getText());
      if (ts.isVariableDeclaration(holder) && ts.isIdentifier(holder.name)) return holder.name.text;
    }
  }
  return '<top>';
}

function tsQualifiedName(node) {
  const names = [node.name.text];
  for (let p = node.parent; p; p = p.parent) {
    if (ts.isModuleDeclaration(p)) names.unshift(p.name.text);
  }
  return names.join('.');
}

/**
 * The parameters an overload signature takes as one rest parameter of a tuple type (`(...args: Shape)`, `type Shape = [name: string,
 * size: number]`, or the tuple written in place): { params, paramTypes } read by position, a labelled member by its label, an
 * unlabelled one as `arg<i>`, each with its own type node; { problem } for a tuple the audit cannot hold to one Java shape (an
 * optional or rest member, or a tuple type it cannot find the declaration of); null for any other parameter list.
 */
function tupleParameters(d, checker) {
  if (d.parameters.length !== 1 || !d.parameters[0].dotDotDotToken || !d.parameters[0].type) return null;
  const strip = (n) => { while (n && ts.isParenthesizedTypeNode(n)) n = n.type; return n; };
  let node = strip(d.parameters[0].type);
  // a plain alias, or an alias of an alias (`type A = B`, `type B = [..]`), to the tuple; a circular chain stops at its first repeat
  const seen = new Set();
  while (ts.isTypeReferenceNode(node) && !node.typeArguments && !seen.has(node)) {
    seen.add(node);
    let symbol = checker.getSymbolAtLocation(node.typeName);
    if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
    const alias = symbol && (symbol.declarations || []).find((x) => ts.isTypeAliasDeclaration(x) && !x.typeParameters);
    if (!alias) break;
    node = strip(alias.type);
  }
  if (!ts.isTupleTypeNode(node)) {
    // a rest parameter whose type is a tuple, or a union holding one, that is not a tuple written in a plain alias
    const type = checker.getTypeFromTypeNode(d.parameters[0].type);
    const tuples = type.isUnion() ? type.types.some((t) => checker.isTupleType(t)) : checker.isTupleType(type);
    return tuples ? { problem: `the tuple ${d.parameters[0].type.getText()} is not written as a tuple type or a plain alias of one` } : null;
  }
  const params = [];
  const paramTypes = [];
  for (const [i, m] of node.elements.entries()) {
    const named = ts.isNamedTupleMember(m);
    if ((named && (m.questionToken || m.dotDotDotToken)) || ts.isOptionalTypeNode(m) || ts.isRestTypeNode(m)) {
      return { problem: `member ${i + 1} of ${d.parameters[0].type.getText()} is optional or a rest: each member of a tuple overload is one parameter of its Java shape` };
    }
    params.push(named ? m.name.text : `arg${i}`);
    paramTypes.push(named ? m.type : m);
  }
  return { params, paramTypes };
}

/** The classes, interfaces and enums of the core's TS files: constructors and methods with their dispatchers. */
function indexTypeScript(program, coreFiles) {
  const checker = program.getTypeChecker();
  const diagnostics = [];
  const classes = new Map();
  const interfacesOf = new Map();
  for (const path of coreFiles) {
    const sf = program.getSourceFile(path);
    const pkg = javaPackageOfTs(path);
    const visit = (n) => {
      if ((ts.isClassDeclaration(n) || ts.isInterfaceDeclaration(n)) && n.name) {
        const tsName = tsQualifiedName(n);
        const qname = `${pkg}.${tsName}`;
        const entry = classes.get(qname) || { qname, tsName, path, kind: ts.isClassDeclaration(n) ? 'class' : 'interface', node: n,
          ctor: null, methods: new Map(), extendsNode: null };
        if (ts.isClassDeclaration(n)) {
          entry.kind = 'class';
          entry.node = n;
          for (const h of n.heritageClauses || []) if (h.token === ts.SyntaxKind.ExtendsKeyword) entry.extendsNode = h.types[0].expression;
        }
        // the declarations of each name in this class body: TypeScript overload signatures (no body) come before their
        // implementation; a static and an instance method may share a name (a Java static overload): two keys
        const groups = new Map();
        for (const member of n.members) {
          let key = null;
          if (ts.isConstructorDeclaration(member)) key = 'constructor';
          else if ((ts.isMethodDeclaration(member) || ts.isMethodSignature(member)) && member.name && ts.isIdentifier(member.name)) {
            key = (ts.getCombinedModifierFlags(member) & ts.ModifierFlags.Static ? 'static:' : '') + member.name.text;
          }
          if (key === null) continue;
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(member);
        }
        const signatureOf = (d) => {
          // an overload signature that takes its shape as one rest parameter of a tuple type (`...args: Shape`): the tuple's
          // members are its parameters; a tuple the audit cannot read as one shape is a diagnostic that fails --check
          const tuple = d.body ? null : tupleParameters(d, checker);
          if (tuple && tuple.problem) {
            const sf = d.getSourceFile();
            const line = sf.getLineAndCharacterOfPosition(d.getStart(sf)).line + 1;
            const file = sf.fileName.startsWith('/virtual/') ? sf.fileName.slice('/virtual/'.length) : sf.fileName;
            diagnostics.push(`${file}:${line}: tuple overload: ${tuple.problem}`);
          } else if (tuple) {
            return { node: d, params: tuple.params, paramTypes: tuple.paramTypes, optional: tuple.params.map(() => false), rest: false,
              javaTags: javaTagsOf(d) };
          }
          return { node: d, params: d.parameters.map((p) => p.name.getText()), paramTypes: d.parameters.map((p) => p.type || null),
            optional: d.parameters.map((p) => !!p.questionToken || !!p.initializer), rest: d.parameters.some((p) => p.dotDotDotToken),
            javaTags: javaTagsOf(d) };
        };
        for (const [key, decls] of groups) {
          // overload signatures: the bodiless declarations before the implementation, in a class (form 2)
          const impl = ts.isClassDeclaration(n) ? decls.find((d) => d.body) : null;
          const sigs = impl ? decls.slice(0, decls.indexOf(impl)).filter((d) => !d.body) : [];
          const overloads = sigs.length ? sigs.map(signatureOf) : null;
          if (key === 'constructor') {
            if (!impl && !decls.some((d) => d.body)) continue;
            const member = impl || decls.find((d) => d.body);
            entry.ctor = { ...signatureOf(member), branches: overloads ? null : dispatcherOf(member.body), overloads,
              chain: overloads ? formTwoChainOf(member.body) : null };
            continue;
          }
          const member = overloads ? impl : decls[0];
          const record = { name: member.name.text, ...signatureOf(member),
            branches: member.body && !overloads ? dispatcherOf(member.body) : null, overloads,
            chain: overloads ? formTwoChainOf(member.body) : null,
            static: !!(ts.getCombinedModifierFlags(member) & ts.ModifierFlags.Static) };
          if (!entry.methods.has(key)) entry.methods.set(key, record);
        }
        // `public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.model.Selectable", ...]` in the class body
        for (const member of n.members) {
          if (ts.isPropertyDeclaration(member) && ts.isIdentifier(member.name) && member.name.text === '__interfaces'
              && (ts.getCombinedModifierFlags(member) & ts.ModifierFlags.Static) && member.initializer
              && ts.isArrayLiteralExpression(member.initializer)) {
            interfacesOf.set(qname, member.initializer.elements.filter(ts.isStringLiteral).map((e) => e.text));
          }
        }
        classes.set(qname, entry);
      }
      if (ts.isEnumDeclaration(n)) {
        const tsName = tsQualifiedName(n);
        classes.set(`${pkg}.${tsName}`, { qname: `${pkg}.${tsName}`, tsName, path, kind: 'enum', node: n, ctor: null, methods: new Map() });
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return { classes, interfacesOf, diagnostics };
}

function makeProgram(files) {
  const options = { target: ts.ScriptTarget.ES5, types: [], allowJs: true, checkJs: false, noEmit: true, noResolve: true,
    skipLibCheck: true, newLine: ts.NewLineKind.LineFeed };
  const host = ts.createCompilerHost(options, true);
  const byName = new Map(files.map((f) => [resolve('/virtual', f.path), f]));
  const originalGet = host.getSourceFile.bind(host);
  host.getSourceFile = (name, version) => {
    const f = byName.get(name);
    if (f) return ts.createSourceFile(f.path, f.text, version, true, f.path.endsWith('.js') ? ts.ScriptKind.JS : ts.ScriptKind.TS);
    return originalGet(name, version);
  };
  host.fileExists = (name) => byName.has(name) || ts.sys.fileExists(name);
  host.readFile = (name) => (byName.has(name) ? byName.get(name).text : ts.sys.readFile(name));
  host.getCurrentDirectory = () => '/virtual';
  const program = ts.createProgram(files.map((f) => resolve('/virtual', f.path)), options, host);
  return { program, sourceFile: (path) => program.getSourceFile(resolve('/virtual', path)) };
}

/**
 * Runs each kept Java shape through the TS dispatchers, and every call of a constructor or of an overloaded method in the
 * TS (`ts`: [{path, text}], core files and declaration files) and the hand-written JS (`js`) through the same dispatchers.
 * Returns the inventory with, per member, the TS branch it reaches (`ts`), its matched call count (`calls`), and the wave-1
 * slots (`tests: []` for a kept or replaced shape, `exempt` for an erased one nothing calls); the defects; the unverified
 * calls; and counts.
 */
export function auditTypeScript({ inventory, ts: tsFiles, js = [], keepTests = new Map(), keepAwaiting = new Set(), shipped = null, shapes = null, tsNames = TS_NAMES }) {
  // a JS file the build does not ship (shipped: the set of its paths; null: all) holds no live call
  const live = (at) => shipped === null || !at.startsWith('sh3djs/src/') || at.startsWith('sh3djs/src/core/') || shipped.has(at.slice(0, at.lastIndexOf(':')));
  const all = [...tsFiles, ...js];
  const { program, sourceFile } = makeProgram(all);
  const checker = program.getTypeChecker();
  const coreFiles = tsFiles.filter((f) => javaPackageOfTs(f.path) && !f.path.endsWith('.d.ts')).map((f) => resolve('/virtual', f.path));
  const { classes: tsClasses, interfacesOf, diagnostics: indexDiagnostics } = indexTypeScript(program, coreFiles);
  const rel = (sf) => (sf.fileName.startsWith('/virtual/') ? sf.fileName.slice('/virtual/'.length) : sf.fileName);
  const where = (node) => {
    const sf = node.getSourceFile();
    return `${rel(sf)}:${sf.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
  };

  // --- class relations, from the TS (what runs) ---
  const declToQname = new Map();
  for (const c of tsClasses.values()) declToQname.set(c.node, c.qname);
  const qnameOfSymbol = (symbol) => {
    if (!symbol) return null;
    if (symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
    for (const d of symbol.declarations || []) if (declToQname.has(d)) return declToQname.get(d);
    return null;
  };
  const superOf = new Map();
  for (const c of tsClasses.values()) {
    if (c.extendsNode) superOf.set(c.qname, qnameOfSymbol(checker.getSymbolAtLocation(c.extendsNode)));
  }
  const ifacesOfClass = (q) => {
    for (let c = q; c; c = superOf.get(c)) if (interfacesOf.has(c)) return interfacesOf.get(c);
    return [];
  };
  const javaIface = (q) => inventory.index.get(q);
  const ifaceExtends = (a, b, seen = new Set()) => {
    if (a === b) return true;
    if (seen.has(a)) return false;
    seen.add(a);
    const t = javaIface(a);
    return !!t && t.interfacesResolved.some((s) => ifaceExtends(s, b, seen));
  };
  const subclassesOf = new Map();
  for (const [sub, sup] of superOf) {
    for (let s = sup; s; s = superOf.get(s)) {
      if (!subclassesOf.has(s)) subclassesOf.set(s, []);
      subclassesOf.get(s).push(sub);
    }
  }
  const world = {
    javaName: (name) => javaNameOf(name, tsNames),
    isCoreClass: (q) => tsClasses.has(q) && tsClasses.get(q).kind === 'class',
    isCoreEnum: (q) => tsClasses.has(q) && tsClasses.get(q).kind === 'enum',
    isSubclass: (a, b) => { for (let c = a; c; c = superOf.get(c)) if (c === b) return true; return false; },
    interfacesOf: ifacesOfClass,
    implementsIface: (cls, q) => ifacesOfClass(cls).includes(q),
    anySubclassImplements: (cls, q) => (subclassesOf.get(cls) || []).some((s) => ifacesOfClass(s).includes(q)),
    ifaceExtends,
    javaClass: (q) => { const t = inventory.index.get(q); return !!t && (t.kind === 'class' || t.kind === 'enum'); },
    javaSubtype: (a, b) => isJavaSubtype(a, b, inventory.index),
    resolveClass: (text) => {
      const byTs = [...tsClasses.values()].filter((c) => c.tsName === text || c.tsName.endsWith('.' + text) && !text.includes('.'));
      if (byTs.length === 1) return byTs[0].qname;
      const exact = [...tsClasses.values()].find((c) => c.tsName === text);
      if (exact) return exact.qname;
      // a core Java class the TS does not define (UserPreferences, LengthUnit: written in JS)
      const java = CORE_PACKAGES.map((p) => `${PKG_PREFIX}${p}.${text}`).filter((q) => inventory.index.has(q));
      return java.length === 1 ? java[0] : null;
    },
    // `C.m(x)`, a static method of a core class whose declared return type is a type predicate on its one parameter and whose
    // body is one `return <test>;`: { param, test }, else null
    typeGuardOf: (call) => {
      const callee = unwrap(call.expression);
      if (!ts.isPropertyAccessExpression(callee) || !ts.isIdentifier(callee.expression)) return null;
      const q = world.resolveClass(callee.expression.text);
      const owner = q ? tsClasses.get(q) : null;
      const method = owner && owner.methods ? owner.methods.get(`static:${callee.name.text}`) : null;
      const node = method ? method.node : null;
      if (!node || method.params.length !== 1 || !node.type || !ts.isTypePredicateNode(node.type) || !node.body) return null;
      const [only] = node.body.statements;
      return node.body.statements.length === 1 && ts.isReturnStatement(only) && only.expression ? { param: method.params[0], test: only.expression } : null;
    },
  };

  const defects = [];
  const notes = [];

  // --- superclasses: the Java `extends` against the TS one ---
  // a Java superclass outside the core, and the TS class JSweet gives it (its type mappings and the bridges / the j4ts libraries)
  const FOREIGN_SUPERCLASSES = {
    'java.lang.Exception': 'Error', 'java.lang.RuntimeException': 'Error', 'java.lang.Throwable': 'Error',
    'java.lang.IllegalArgumentException': tsNameOf('java.lang.IllegalArgumentException', tsNames), // the bridge of src/bridges/Errors.ts, which the core throws for it
    'java.util.EventObject': 'EventObject', 'javax.swing.undo.AbstractUndoableEdit': tsNameOf('javax.swing.undo.AbstractUndoableEdit', tsNames),
    'org.xml.sax.helpers.DefaultHandler': 'DefaultHandler', // SAXParserJSweetAdapter's type mapping
  };
  // differences that are upstream's choice, with the reason
  const INTENTIONAL_SUPERCLASSES = {
    'com.eteks.sweethome3d.io.XMLWriter': 'the adapter maps OutputStream to StringWriter and gives XMLWriter its own `out` field (beforeTypeBody) and constructor (@Replace): it writes to a StringWriter instead of extending java.io.FilterWriter',
  };
  // the SAX handler's `characters(char[],int,int)`: XmlReader (libraries wave plan 1, Task 3) gives the characters of a text as a
  // string, which the TS method declares and reads with `substring` (a Java char[] is an array everywhere else)
  const STRING_CHAR_ARRAYS = new Set(['com.eteks.sweethome3d.io.HomeXMLHandler#characters(char[],int,int)']);
  const hierarchy = [];
  for (const c of tsClasses.values()) {
    const t = inventory.index.get(c.qname);
    if (c.kind !== 'class' || !t || t.kind !== 'class') continue;
    const javaSuper = t.superclassResolved && t.superclassResolved !== 'java.lang.Object' ? t.superclassResolved : null;
    const tsSuper = c.extendsNode ? superOf.get(c.qname) || c.extendsNode.getText() : null;
    const expected = javaSuper === null ? null : tsClasses.has(javaSuper) ? javaSuper : FOREIGN_SUPERCLASSES[javaSuper] || javaSuper;
    if (expected === tsSuper) continue;
    const reason = INTENTIONAL_SUPERCLASSES[c.qname];
    hierarchy.push({ class: c.qname, java: javaSuper, ts: tsSuper, ...(reason ? { intentional: reason } : {}) });
    if (!reason) {
      defects.push({ kind: tsSuper === null ? 'superclass-lost' : 'superclass-differs', member: c.qname, at: `${t.file}:${t.line}`,
        detail: `the Java class extends ${javaSuper}, the TS class ${tsSuper === null ? 'extends nothing' : `extends ${tsSuper}`}` });
    }
  }
  hierarchy.sort((x, y) => (x.class < y.class ? -1 : 1));

  // --- members of the inventory, by class ---
  const invByClass = new Map(inventory.classes.map((c) => [c.java, c]));
  const javaType = (q) => inventory.index.get(q);
  const out = JSON.parse(JSON.stringify(inventory.classes));
  const outByClass = new Map(out.map((c) => [c.java, c]));
  const javaMemberById = (q, id) => { const t = javaType(q); return t ? t.members.find((m) => memberId(m) === id) : null; };

  // the nearest TS declaration of a member, up the TS class chain
  const tsMethod = (q, name, isStatic = false) => {
    const key = isStatic ? `static:${name}` : name;
    for (let c = q; c; c = superOf.get(c)) {
      const cls = tsClasses.get(c);
      if (cls && cls.methods.has(key)) return { owner: c, method: cls.methods.get(key) };
    }
    return null;
  };
  // the Java shape a mangled implementation name designates, looked up in q and its ancestors
  const shapeOfMangled = (q, mangled) => {
    for (const a of [q, ...inventory.ancestorsOf(q)]) {
      const t = javaType(a);
      if (!t) continue;
      for (const m of t.members) if (m.kind === 'method' && mangledName(m.name, m.types) === mangled) return { owner: a, member: m };
    }
    return null;
  };
  // the Java shape a plain (not dispatched) TS method stands for: the non-erased shape of that name and arity in its class
  const shapeOfPlain = (q, name, arity, isStatic) => {
    const t = javaType(q);
    if (!t) return null;
    const all = t.members.filter((m) => m.kind === 'method' && m.name === name && !!m.static === isStatic);
    const shapes = all.filter((m) => !m.adapter.startsWith('erased'));
    const exact = shapes.filter((m) => m.params.length === arity);
    if (exact.length === 1) return { owner: q, member: exact[0] };
    // a call with fewer arguments than the plain function declares, matching an erased shape whose uses the adapter kept
    // (HomeObject.addPropertyChangeListener(listener), served by the replaced two-argument body)
    const erasedExact = all.filter((m) => m.params.length === arity && m.adapter.startsWith('erased'));
    if (!exact.length && erasedExact.length === 1) return { owner: q, member: erasedExact[0] };
    return shapes.length === 1 ? { owner: q, member: shapes[0] } : null;
  };

  // --- refactored overload families (docs/AUDIT.md, "Refactored overload families"): the three forms and the @java tag ---
  const diagnostics = [...indexDiagnostics];
  // the Java shape `id` of q or of one of its ancestors (private shapes included: a tag may name one)
  const javaShapeById = (q, id) => {
    for (const a of [q, ...inventory.ancestorsOf(q)]) {
      const t = javaType(a);
      const member = t ? t.members.find((x) => memberId(x) === id) : null;
      if (member) return { owner: a, member };
    }
    return null;
  };
  // the name a member implementing a Java shape must have (plan, "Forms a refactored overload family may take"): a method
  // shape, its Java name or `<javaName>With<ParamName>`, static exactly when the Java method is; a constructor shape of the
  // class <q> itself (a superclass's is not its subclass's), the constructor or a static factory `<Class>With<ParamName>`; a
  // problem text, or null
  const withName = (name, javaName) => name.startsWith(javaName + 'With') && /^[A-Z]/.test(name.slice(javaName.length + 4));
  const tagNameProblem = (q, key, shape) => {
    const isCtor = shape.member.kind === 'constructor';
    const javaName = isCtor ? javaType(shape.owner).simple : shape.member.name;
    if (key === 'constructor' && !isCtor) return `constructor is not ${javaName}`;
    const isStatic = key.startsWith('static:');
    const name = isStatic ? key.slice('static:'.length) : key;
    const what = `${isStatic ? 'static ' : ''}${name}`;
    const id = memberId(shape.member);
    if (isCtor) {
      if (key !== 'constructor' && !(isStatic && withName(name, javaName))) return `${what} is neither ${javaName} nor ${javaName}With<ParamName>`;
      return shape.owner === q ? null : `${id} is a constructor of ${shape.owner.slice(PKG_PREFIX.length)}, not of ${q.slice(PKG_PREFIX.length)}`;
    }
    if (name !== javaName && !withName(name, javaName)) return `${what} is neither ${javaName} nor ${javaName}With<ParamName>`;
    if (isStatic && !shape.member.static) return `${what} is static, ${id} is an instance method`;
    if (!isStatic && shape.member.static) return `${what} is an instance method, ${id} is static`;
    return null;
  };
  // every @java tag of each TS class: Map(qname -> Map(<Java shape id> -> {fn, sig, overload, label, at, shape})); a tag that
  // names no Java shape of the class, sits on a member of another name, or names a shape another member of the class already
  // names, is a diagnostic
  const tagIndex = new Map();
  for (const c of tsClasses.values()) {
    if (c.kind === 'enum') continue;
    const byId = new Map();
    for (const [key, fn] of [...(c.ctor ? [['constructor', c.ctor]] : []), ...c.methods]) {
      const what = key === 'constructor' ? 'constructor' : key.startsWith('static:') ? `static ${key.slice('static:'.length)}` : key;
      for (const [sig, overload] of [[fn, null], ...(fn.overloads || []).map((o, i) => [o, i])]) {
        for (const tag of sig.javaTags || []) {
          const at = where(tag.node);
          const parsed = /^([\w$]+\([^()]*\))/.exec(tag.text);
          if (!parsed) { diagnostics.push(`${at}: @java ${tag.text}: not a Java signature, name(type,...)`); continue; }
          const id = parsed[1].replace(/\s+/g, '');
          const shape = javaShapeById(c.qname, id);
          if (!shape) { diagnostics.push(`${at}: @java ${tag.text}: ${c.qname} has no Java shape ${id}`); continue; }
          const misnamed = tagNameProblem(c.qname, key, shape);
          if (misnamed) { diagnostics.push(`${at}: @java ${tag.text}: ${misnamed}`); continue; }
          if (byId.has(id)) { diagnostics.push(`${at}: @java ${tag.text}: already named at ${byId.get(id).at}`); continue; }
          byId.set(id, { fn, sig, overload, at, shape, label: `@java ${what}${overload === null ? '' : ` overload ${overload + 1}`}` });
        }
      }
    }
    if (byId.size) tagIndex.set(c.qname, byId);
  }
  const taggedOf = (q, id) => (tagIndex.has(q) ? tagIndex.get(q).get(id) || null : null);
  // a function written by hand in stage 2 (overload signatures or @java tags): its calls are audited whatever its name
  const refactored = (fn) => !!fn && (!!fn.overloads || (fn.javaTags || []).length > 0);
  const arityText = (sig) => {
    const fixed = sig.params.length - (sig.rest ? 1 : 0);
    const required = sig.optional.filter((o, i) => !o && i < fixed).length;
    return sig.rest ? `${required} or more` : required === sig.params.length ? `${required}` : `${required} to ${sig.params.length}`;
  };
  const arityAdmits = (sig, n) => {
    const fixed = sig.params.length - (sig.rest ? 1 : 0);
    const required = sig.optional.filter((o, i) => !o && i < fixed).length;
    return sig.rest ? n >= required : n >= required && n <= sig.params.length;
  };
  const declaredValue = (sig, i) => (sig.paramTypes[i] ? valueOfType(checker.getTypeFromTypeNode(sig.paramTypes[i])) : null);
  // why argument values cannot run a signature (their count, or an argument its declared type rules out), or null
  const misfit = (sig, args) => {
    if (!arityAdmits(sig, args.length)) return `${args.length} argument(s), it takes ${arityText(sig)}`;
    const fixed = sig.params.length - (sig.rest ? 1 : 0);
    const clash = args.findIndex((a, i) => i < fixed && sig.paramTypes[i] && clashes(a, declaredValue(sig, i)));
    return clash >= 0 ? `argument ${clash + 1} is ${kindText(args[clash])}, it declares ${sig.paramTypes[clash].getText()}` : null;
  };
  // how a signature takes the arguments of a Java shape: -1 when its count or a declared type rules them out, else a score
  // (2 per argument of exactly the declared type, 1 per argument the declared type merely accepts)
  const javaFit = (sig, args) => {
    if (!arityAdmits(sig, args.length)) return -1;
    const fixed = sig.params.length - (sig.rest ? 1 : 0);
    let score = 0;
    for (let i = 0; i < args.length && i < fixed; i++) {
      const s = acceptance(declaredValue(sig, i), args[i]);
      if (s < 0) return -1;
      score += s;
    }
    return score;
  };
  // why a signature does not take the arguments of a Java shape (javaFit below -1): their count, or the first argument a
  // declared type does not accept
  const javaMisfit = (sig, args) => {
    if (!arityAdmits(sig, args.length)) return `${args.length} argument(s), it takes ${arityText(sig)}`;
    const fixed = sig.params.length - (sig.rest ? 1 : 0);
    const i = args.findIndex((a, k) => k < fixed && acceptance(declaredValue(sig, k), a) < 0);
    return i >= 0 ? `argument ${i + 1} is ${kindText(args[i])}${args[i].enum ? ` (${args[i].enum.slice(PKG_PREFIX.length)})` : ''}, it declares ${sig.paramTypes[i].getText()}` : null;
  };
  // the Java-typed arguments of a shape, the enclosing instance first for a TS constructor that takes `__parent`
  const javaArgsOf = (member, owner, fn) => {
    const args = member.types.map((ty, i) => javaValue(ty, inventory, member.elemTypes[i]));
    if (member.kind === 'constructor' && fn.params[0] === '__parent') args.unshift({ k: 'object', cls: javaType(owner).outer });
    return args;
  };
  // the branch of a form-2 chain that takes the arguments (a plain `else` takes what the tests before it leave): {index,
  // certain, taken: the branches that may take them}; the chain may test `arguments.length`
  const chainBranch = (chain, args, params, rest = false) => {
    const env = { '#argc': args.length };
    // a rest parameter (the last one) holds the arguments from its place on: `args.length` and `args[i]` read them
    params.forEach((p, i) => { env[p] = rest && i === params.length - 1 ? { k: 'array', elem: V.unknown, items: args.slice(i) } : i < args.length ? args[i] : V.undef; });
    const taken = new Set();
    for (let i = 0; i < chain.length; i++) {
      const r = chain[i].test === null ? YES : evaluateTest(chain[i].test, env, params, world);
      if (r === NO) continue;
      taken.add(i);
      if (r === YES) return { index: i, certain: taken.size === 1, taken };
    }
    return { index: chain.length - 1, certain: false, taken };
  };
  // the branches of a form-2 chain that the declared parameter types of an overload signature reach
  const overloadBranchCache = new Map();
  const overloadBranches = (fn, sig) => {
    if (overloadBranchCache.has(sig)) return overloadBranchCache.get(sig);
    const out = new Set();
    const fixed = sig.params.length - (sig.rest ? 1 : 0);
    const values = sig.params.slice(0, fixed).map((_, i) => declaredValue(sig, i) || V.unknown);
    for (let n = 0; n <= fixed; n++) if (arityAdmits(sig, n)) for (const b of chainBranch(fn.chain, values.slice(0, n), fn.params, fn.rest).taken) out.add(b);
    overloadBranchCache.set(sig, out);
    return out;
  };
  // the Java shape an overload signature stands for: the one its @java tag names, else the kept Java shape (of its class, or
  // inherited) whose types it takes best, when only one does
  const overloadShapeCache = new Map();
  const overloadShape = (fn, i, ownerQ, name) => {
    const sig = fn.overloads[i];
    if (overloadShapeCache.has(sig)) return overloadShapeCache.get(sig);
    const tagged = tagIndex.has(ownerQ) ? [...tagIndex.get(ownerQ).values()].filter((e) => e.sig === sig) : [];
    let shape = tagged.length ? tagged[0].shape : null;
    if (!shape && javaType(ownerQ)) {
      const own = javaType(ownerQ).members.filter((m) => !m.adapter.startsWith('erased')
        && (name === null ? m.kind === 'constructor' : m.kind === 'method' && m.name === name && !!m.static === !!fn.static));
      const inherited = name === null || fn.static ? [] : inventory.ancestorsOf(ownerQ).flatMap((a) => (javaType(a) ? javaType(a).members.map((m) => ({ a, m })) : []))
        .filter(({ m }) => m.kind === 'method' && m.name === name && m.access !== 'private' && !m.static && !m.adapter.startsWith('erased'));
      const candidates = [...own.map((m) => ({ owner: ownerQ, member: m })), ...inherited.map(({ a, m }) => ({ owner: a, member: m }))];
      const scores = candidates.map((c) => javaFit(sig, javaArgsOf(c.member, ownerQ, fn)));
      const best = Math.max(-1, ...scores);
      const top = candidates.filter((_, k) => scores[k] === best);
      if (best >= 0 && top.length === 1) shape = top[0];
    }
    overloadShapeCache.set(sig, shape);
    return shape;
  };
  // a Java shape through the overload signatures of a form-2 function: the one that takes its arguments best
  const viaOverloads = (fn, args, reached) => {
    const scores = fn.overloads.map((sig) => javaFit(sig, args));
    const best = Math.max(-1, ...scores);
    if (best < 0) return { result: 'defect', detail: 'no overload signature takes arguments of its Java types' };
    const top = scores.map((x, i) => (x === best ? i : -1)).filter((i) => i >= 0);
    if (top.length > 1) return { result: 'unverified', detail: `overloads ${top.map((i) => i + 1).join(', ')} take arguments of its Java types alike` };
    return { result: 'matched', label: `overload ${top[0] + 1}`, reached, form2: { fn, overload: top[0] } };
  };
  // a plain function that stands for two or more kept Java shapes of its name (form 1, or a split left untagged): it must
  // take the Java types of each (javaFit: a declared type must accept the argument, not merely not clash with it)
  const keptShapesNamed = (q, m) => {
    const t = javaType(q);
    return t ? t.members.filter((x) => x.kind === m.kind && !x.adapter.startsWith('erased')
      && (m.kind === 'constructor' || (x.name === m.name && !!x.static === !!m.static))).length : 0;
  };
  const plainMisfit = (fn, args, what) => (javaFit(fn, args) < 0
    ? { result: 'defect', detail: `the plain TS ${what} does not take arguments of its Java types: ${javaMisfit(fn, args)}` } : null);
  // a Java shape through the member its @java tag names
  const viaTag = (tagged, args, reached) => {
    if (javaFit(tagged.sig, args) < 0) {
      // the file, not the line: the committed inventory holds no TS line (a diagnostic does, as it must be fixed at once)
      return { result: 'defect', detail: `${tagged.label} (${tagged.at.slice(0, tagged.at.lastIndexOf(':'))}) does not take arguments of its Java types: ${javaMisfit(tagged.sig, args)}` };
    }
    return { result: 'matched', label: tagged.label, reached, ...(tagged.overload === null ? {} : { form2: { fn: tagged.fn, overload: tagged.overload } }) };
  };
  // the Java shape a call of a plain function carrying @java tags reaches: the tagged shape of that many parameters, or its
  // only one
  const taggedReach = (fn, args, ownerQ) => {
    const shapes = tagIndex.has(ownerQ) ? [...tagIndex.get(ownerQ).values()].filter((e) => e.sig === fn).map((e) => e.shape) : [];
    const exact = shapes.filter((x) => x.member.params.length === args.length);
    return exact.length === 1 ? exact[0] : shapes.length === 1 ? shapes[0] : null;
  };
  // the JSweet mangled names of the Java shapes (`deriveStyle$float`): a call of one the TS no longer declares throws
  const javaMangled = new Set();
  for (const t of inventory.index.values()) for (const m of t.members || []) if (m.kind === 'method') javaMangled.add(mangledName(m.name, m.types));
  const declaresName = (c, name) => !!c && (c.methods.has(name) || c.methods.has(`static:${name}`));
  const mangledGone = (q, name) => {
    if (!javaMangled.has(name)) return null;
    if (q && tsClasses.has(q) && tsClasses.get(q).kind === 'class') {
      for (let c = q; c; c = superOf.get(c)) if (declaresName(tsClasses.get(c), name)) return null;
      if ((subclassesOf.get(q) || []).some((sub) => declaresName(tsClasses.get(sub), name))) return null;
      return `no method ${name} on ${q.slice(PKG_PREFIX.length)}, its superclasses or subclasses: a JSweet mangled name the TS no longer has`;
    }
    if ([...tsClasses.values()].some((c) => declaresName(c, name))) return null;
    return `no core class has a method ${name}: a JSweet mangled name the TS no longer has`;
  };

  /**
   * Dispatches abstract arguments through a TS method or constructor: { result: 'matched'|'defect'|'unverified', reached:
   * {owner, member}|null, label, detail }. `site`: the call node, for a form-2 function called from the TS (the checker's
   * resolved overload signature).
   */
  const dispatch = (fn, args, ownerQ, name, depth = 0, site = null) => {
    // an argument that may be one of several kinds (a union): each combination is dispatched on its own, since a test
    // like `typeof p === 'string' || p === null` holds for each member of string | null, not for an unknown value
    const unionAt = args.findIndex((a) => a && a.union && a.k === 'unknown');
    if (unionAt >= 0) {
      const combos = args.reduce((n, a) => n * (a && a.union ? a.union.length : 1), 1);
      if (combos <= 64) {
        const results = args[unionAt].union.map((member) => dispatch(fn, args.map((a, i) => (i === unionAt ? member : a)), ownerQ, name, depth, site));
        if (results.every((r) => r.result === 'matched')) {
          const same = results.every((r) => r.label === results[0].label);
          return same ? results[0] : { result: 'matched', label: results.map((r) => r.label).join(' | '), reached: results[0].reached, branch: results[0].branch };
        }
        if (results.every((r) => r.result === 'defect')) return results[0];
        const failing = results.find((r) => r.result !== 'matched');
        const detail = failing.detail.startsWith('for one of the kinds') ? failing.detail : `for one of the kinds the argument may have: ${failing.detail}`;
        // every branch one of the kinds may reach (dispatchShapesOf: the candidates of each, Ruling O): a matched kind its branch, a
        // doubtful one its `maybes`, a defect none; a doubt that names no branch (too deep) may be any branch: 'all'
        const reach = results.map((r) => (r.maybes ? r.maybes
          : r.result === 'matched' ? [...String(r.label || '').matchAll(/(?:^| \| )branch (\d+)/g)].map((x) => Number(x[1]))
            : r.result === 'unverified' ? 'all' : []));
        const maybes = reach.includes('all') ? 'all' : [...new Set(reach.flat())].sort((a, b) => a - b);
        // a kind no branch takes (a defect) is counted as reaching no branch: the shape is not placed whole (`unplaced`), so
        // a branch no shape is placed at may still be one this kind reaches (bin/lib/set-aside.mjs keeps its operands real)
        const unplaced = results.some((r) => r.result === 'defect');
        return { result: 'unverified', detail, ...(maybes === 'all' || maybes.length ? { maybes } : {}), ...(unplaced ? { unplaced } : {}) };
      }
    }
    if (depth > 8) return { result: 'unverified', detail: 'dispatch too deep' };
    if (fn.overloads) {
      // form 2. A TS call: the overload signature the checker resolves it to, unless an argument is typed any (the checker
      // then takes the first overload whatever the value is at run time)
      const typed = (a) => !(checker.getTypeAtLocation(a).flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown));
      if (site && !rel(site.getSourceFile()).endsWith('.js') && [...(site.arguments || [])].every(typed)) {
        const resolved = checker.getResolvedSignature(site);
        const i = resolved ? fn.overloads.findIndex((o) => o.node === resolved.declaration) : -1;
        if (i >= 0) {
          const why = misfit(fn.overloads[i], args);
          if (why) return { result: 'defect', detail: `overload ${i + 1}: ${why}` };
          return { result: 'matched', label: `overload ${i + 1}`, reached: overloadShape(fn, i, ownerQ, name) };
        }
      }
      // a JS call: the hand-written chain, then the overload signatures that the branch it reaches stands for
      if (args.length > fn.params.length && !fn.rest) return { result: 'defect', detail: `${args.length} arguments, the implementation has ${fn.params.length} parameters` };
      let candidates = fn.overloads.map((_, i) => i);
      let path = null;
      let certain = true;
      if (fn.chain) {
        const r = chainBranch(fn.chain, args, fn.params, fn.rest);
        certain = r.certain;
        path = certain ? `branch ${r.index + 1}` : `branches ${[...r.taken].map((b) => b + 1).join(', ')}`;
        const target = certain ? branchTarget(fn.chain[r.index].body) : null;
        if (target && target.via === 'super' && target.name === name) {
          const parent = tsMethod(superOf.get(ownerQ), name, fn.static);
          if (!parent) return { result: 'defect', detail: `${path} calls super.${name}, which no superclass declares` };
          const inner = dispatch(parent.method, args, parent.owner, name, depth + 1, site);
          // the superclass's branch numbers are not this chain's: a doubt there names this chain's branch, which took it
          return { ...inner, label: `${path} -> super: ${inner.label || ''}`.trim(), maybes: inner.result === 'unverified' ? [r.index + 1] : undefined };
        }
        candidates = candidates.filter((i) => [...overloadBranches(fn, fn.overloads[i])].some((b) => r.taken.has(b)));
      }
      const fitting = candidates.filter((i) => !misfit(fn.overloads[i], args));
      if (!fitting.length) {
        const of = candidates.length ? `overload ${candidates.map((i) => i + 1).join(', ')}` : 'no overload signature';
        return { result: 'defect', detail: path ? `${path} stands for ${of}, which does not take these arguments` : 'no overload signature takes these arguments' };
      }
      if (!certain) return { result: 'unverified', detail: `${path} may take it` };
      const reached = fitting.map((i) => overloadShape(fn, i, ownerQ, name));
      const same = reached.every((x) => x && reached[0] && x.member === reached[0].member);
      return { result: 'matched', label: fitting.length === 1 ? `overload ${fitting[0] + 1}` : path || 'overloads', reached: same ? reached[0] : null };
    }
    if (!fn.branches) {
      // a plain function: JS does not check counts; a count other than the declared one is a call no Java shape has
      const fixed = fn.params.length - (fn.rest ? 1 : 0);
      const required = fn.optional ? fn.optional.filter((o, i) => !o && i < fixed).length : fixed;
      const ok = fn.rest ? args.length >= fixed : args.length <= fn.params.length && args.length >= required;
      if (!ok) return { result: 'defect', detail: `${args.length} argument(s), the TS ${name === null ? 'constructor' : 'method'} takes ${fn.params.length}` };
      // JS runs a plain function whatever its arguments; an argument the declared TS type rules out means the call meant
      // another Java shape, which this function's body is not
      const clash = args.findIndex((a, i) => fn.paramTypes && fn.paramTypes[i] && clashes(a, valueOfType(checker.getTypeFromTypeNode(fn.paramTypes[i]))));
      if (clash >= 0) {
        return { result: 'defect', detail: `argument ${clash + 1} is ${kindText(args[clash])}, the TS ${name === null ? 'constructor' : 'method'} declares ${fn.paramTypes[clash].getText()}` };
      }
      const tagged = (fn.javaTags || []).length ? taggedReach(fn, args, ownerQ) : null;
      return { result: 'matched', label: 'method', reached: tagged || (name === null ? null : shapeOfPlain(ownerQ, name, args.length, fn.static)) };
    }
    const env = {};
    fn.params.forEach((p, i) => { env[p] = i < args.length ? args[i] : V.undef; });
    if (args.length > fn.params.length) return { result: 'defect', detail: `${args.length} arguments, the dispatcher has ${fn.params.length} parameters` };
    // every branch whose test may hold, in order: each of them may take the arguments (`maybes`, read by dispatchShapesOf)
    const maybes = [];
    const listed = (list) => (list.length === 1 ? `branch ${list[0]}` : `branches ${list.join(', ')}`);
    for (let i = 0; i < fn.branches.length; i++) {
      const r = evaluateTest(fn.branches[i].test, env, fn.params, world);
      if (r === NO) continue;
      if (r === MAYBE) { maybes.push(i + 1); continue; }
      if (maybes.length) return { result: 'unverified', detail: `${listed(maybes)} may take it before branch ${i + 1}`, label: `branch ${i + 1}`, maybes: [...maybes, i + 1] };
      const label = `branch ${i + 1}`;
      if (name === null) return { result: 'matched', label, branch: i + 1 };
      const target = branchTarget(fn.branches[i].body);
      if (target && target.via === 'super' && target.name === name) {
        const parent = tsMethod(superOf.get(ownerQ), name, fn.static);
        if (!parent) return { result: 'defect', detail: `${label} calls super.${name}, which no superclass declares` };
        const inner = dispatch(parent.method, args, parent.owner, name, depth + 1, site);
        // the superclass's branch numbers are not this dispatcher's: a doubt there names this dispatcher's branch, which took it
        return { ...inner, label: `${label} -> super: ${inner.label || ''}`.trim(), maybes: inner.result === 'unverified' ? [i + 1] : undefined };
      }
      if (target && target.name.startsWith(name + '$')) {
        return { result: 'matched', label: `${label} -> ${target.name}`, reached: shapeOfMangled(ownerQ, target.name) };
      }
      return { result: 'matched', label, reached: null };
    }
    if (maybes.length) return { result: 'unverified', detail: `only ${listed(maybes)} may take it (the argument types are not known)`, maybes };
    return { result: 'defect', detail: 'no branch of the dispatcher takes these arguments' };
  };

  // a kept shape whose Java-typed arguments the dispatcher hands to another shape: harmless when the two differ only by
  // a primitive and its box (float / Float: the same output for a value that is not null), a defect otherwise (the
  // shape never runs: an enum is a number in JS, so deriveStyle(float) and deriveStyle(Alignment) look alike)
  const BOXES = { int: 'java.lang.Integer', float: 'java.lang.Float', long: 'java.lang.Long', double: 'java.lang.Double',
    boolean: 'java.lang.Boolean', short: 'java.lang.Short', byte: 'java.lang.Byte', char: 'java.lang.Character' };
  const propertyEnum = (t) => { const x = inventory.index.get(t); return !!x && x.kind === 'enum' && x.simple.endsWith('Property'); };
  const shadowing = (c, entry, shadowed, by, where, defectKind = 'shadowed') => {
    const boxed = shadowed.types.every((t, i) => t === by.types[i] || BOXES[t] === by.types[i] || BOXES[by.types[i]] === t);
    // a *Property enum is its name, a string, in JS (the adapter's type mapping): the enum shape and the String shape are one
    const property = !boxed && shadowed.types.every((t, i) => t === by.types[i]
      || (propertyEnum(t) && by.types[i] === 'java.lang.String') || (propertyEnum(by.types[i]) && t === 'java.lang.String'));
    if (boxed) {
      notes.push({ kind: 'shadowed-by-boxed-twin', member: `${c.java}#${entry.id}`, detail: `arguments of its Java types reach ${where}, which differs only by boxing` });
    } else if (property) {
      notes.push({ kind: 'shadowed-by-property-twin', member: `${c.java}#${entry.id}`, detail: `arguments of its Java types reach ${where}: a *Property enum is its name in JS, so the two shapes are one` });
    } else {
      defects.push({ kind: defectKind, member: `${c.java}#${entry.id}`, at: `${c.file}:${entry.line}`,
        detail: `kept, but arguments of its Java types reach ${where}: the dispatcher never runs it` });
    }
  };

  // --- 1. each Java shape through the TS ---
  // the kept shapes mapped onto each form-2 function, with the branch of its chain their Java-typed arguments reach
  const formTwoRuns = new Map();
  for (const c of out) {
    const t = javaType(c.java);
    const tsClass = tsClasses.get(c.java);
    for (const entry of c.members) {
      const m = javaMemberById(c.java, entry.id);
      const kept = !entry.adapter.startsWith('erased');
      const args = m.types.map((ty, i) => javaValue(ty, inventory, m.elemTypes[i]));
      if (STRING_CHAR_ARRAYS.has(`${c.java}#${entry.id}`)) args[0] = V.string;
      let r = null;
      if (!tsClass || c.adapter !== 'kept') {
        entry.ts = 'none';
        if (kept && c.adapter === 'kept' && t.kind === 'class') {
          defects.push({ kind: 'kept-without-branch', member: `${c.java}#${entry.id}`, at: `${c.file}:${entry.line}`, detail: 'no TS class' });
        }
        continue;
      }
      // a member carrying `@java <this shape>` implements it, whatever its name and form (the tag wins)
      const tagged = taggedOf(c.java, entry.id);
      if (tagged && tsClass.kind === 'class') {
        r = viaTag(tagged, tagged.sig.params[0] === '__parent' && entry.kind === 'constructor' ? [{ k: 'object', cls: t.outer }, ...args] : args,
          { owner: c.java, member: m });
      } else if (entry.kind === 'constructor') {
        if (t.kind !== 'class') { entry.ts = 'n/a'; continue; }
        const ctor = tsClass.ctor;
        // a non-static inner class: JSweet passes the enclosing instance first, as __parent
        if (ctor && ctor.params[0] === '__parent') args.unshift({ k: 'object', cls: t.outer });
        r = ctor ? (ctor.overloads ? viaOverloads(ctor, args, { owner: c.java, member: m })
          : (!ctor.branches && keptShapesNamed(c.java, m) >= 2 && plainMisfit(ctor, args, 'constructor')) || dispatch(ctor, args, c.java, null))
          : (m.params.length === 0 ? { result: 'matched', label: 'implicit' } : { result: 'defect', detail: 'the TS class has no constructor' });
      } else if (tsClass.kind === 'interface' || tsClass.kind === 'enum') {
        entry.ts = tsClass.methods.has(m.static ? `static:${m.name}` : m.name) || tagged ? 'declared' : (tsClass.kind === 'enum' ? 'n/a' : 'missing');
        if (kept && entry.ts === 'missing' && entry.scope === 'wave1') {
          defects.push({ kind: 'kept-without-branch', member: `${c.java}#${entry.id}`, at: `${c.file}:${entry.line}`, detail: 'the TS interface does not declare it' });
        }
        continue;
      } else {
        const found = tsMethod(c.java, m.name, !!m.static);
        const mangled = tsClasses.get(c.java).methods.get((m.static ? 'static:' : '') + mangledName(m.name, m.types));
        if (!found) r = mangled ? { result: 'matched', label: 'direct', reached: { owner: c.java, member: m } } : { result: 'defect', detail: 'no TS method of that name' };
        else if (found.method.overloads) r = viaOverloads(found.method, args, { owner: c.java, member: m });
        else {
          r = (!found.method.branches && keptShapesNamed(c.java, m) >= 2 && plainMisfit(found.method, args, `method ${m.name}`))
            || dispatch(found.method, args, found.owner, m.name);
          // the dispatcher cannot take these arguments, or may hand them to another shape first (a value test such as
          // TextStyle.deriveStyle's `TextStyle.Alignment[fontName] !== undefined`): only a direct call of the implementation is sure
          if (r.result !== 'matched' && mangled) {
            const why = r.result === 'unverified' ? ` (through the dispatcher: ${r.detail})` : '';
            r = { result: 'matched', label: `direct ${mangledName(m.name, m.types)}${why}`, reached: { owner: c.java, member: m } };
          }
        }
      }
      if (r.result === 'matched' && entry.kind === 'constructor' && kept && r.branch && m.hasBody) {
        const branch = tsClass.ctor.branches[r.branch - 1];
        const predicted = inventory.predicted.find((p) => p.member === `${c.java}#${entry.id}`);
        if (isHollow(branch.body)) {
          defects.push({ kind: 'body-lost', member: `${c.java}#${entry.id}`, at: `${c.file}:${entry.line}`,
            detail: `the TS ${r.label} only reads its arguments and sets field defaults${predicted ? `; ${predicted.detail}` : ''}` });
        } else if (predicted) {
          notes.push({ kind: 'body-restored', member: `${c.java}#${entry.id}`, detail: `${predicted.detail}; the TS ${r.label} has a body (fixed after the conversion)` });
        }
      }
      if (r.result === 'matched' && r.form2 && kept) {
        // the hand-written chain must run the shape in a branch of its own: run its Java-typed arguments through it
        const { fn, overload } = r.form2;
        // (the tag path leaves `args` without the enclosing instance a `__parent` constructor takes first)
        const chainArgs = entry.kind === 'constructor' && fn.params[0] === '__parent' && args.length === m.types.length
          ? [{ k: 'object', cls: t.outer }, ...args] : args;
        const reachedBranch = fn.chain ? chainBranch(fn.chain, chainArgs, fn.params, fn.rest) : null;
        if (!formTwoRuns.has(fn)) formTwoRuns.set(fn, []);
        formTwoRuns.get(fn).push({ c, entry, m, overload, run: reachedBranch, label: r.label, name: entry.kind === 'constructor' ? 'the constructor' : m.name });
      }
      if (r.result === 'matched') {
        entry.ts = r.label;
        if (r.reached && memberId(r.reached.member) !== entry.id && kept && entry.kind === 'method') {
          entry.ts = `${r.label} (reaches ${memberId(r.reached.member)})`;
          if (r.reached.member.params.length === m.params.length) shadowing(c, entry, m, r.reached.member, `${r.label} -> ${memberId(r.reached.member)}`);
        }
        if (!kept) notes.push({ kind: 'erased-but-reachable', member: `${c.java}#${entry.id}`, adapter: entry.adapter, detail: `the TS ${r.label} takes arguments of its Java types` });
      } else if (r.result === 'defect') {
        entry.ts = kept ? 'missing' : 'none';
        if (kept) defects.push({ kind: 'kept-without-branch', member: `${c.java}#${entry.id}`, at: `${c.file}:${entry.line}`, detail: r.detail });
      } else {
        entry.ts = `uncertain (${r.detail})`;
      }
    }
  }
  // --- the kept Java shapes each dispatcher branch stands for (dispatchShapes, bin/lib/set-aside.mjs): only when <shapes> is
  // given, which it fills; nothing above or below reads it. Private shapes count here (a private constructor is a branch Java
  // calls), and so do the inherited shapes a subclass dispatcher takes.
  if (shapes) {
    for (const c of out) {
      const t = javaType(c.java);
      const tsClass = tsClasses.get(c.java);
      if (!t || !tsClass || tsClass.kind !== 'class' || c.adapter !== 'kept') continue;
      const path = tsClass.path.startsWith('/virtual/') ? tsClass.path.slice('/virtual/'.length) : tsClass.path;
      if (!shapes.has(path)) shapes.set(path, new Map());
      const own = t.members.filter((m) => !m.adapter.startsWith('erased'));
      const inherited = inventory.ancestorsOf(c.java).flatMap((a) => (javaType(a) ? javaType(a).members : []))
        .filter((m) => m.kind === 'method' && m.access !== 'private' && !m.static && !m.adapter.startsWith('erased')
          && !own.some((o) => o.kind === 'method' && o.name === m.name && o.types.join(',') === m.types.join(',')));
      for (const m of [...own, ...inherited]) {
        const key = m.kind === 'constructor' ? 'constructor' : (m.static ? 'static:' : '') + m.name;
        const fn = m.kind === 'constructor' ? tsClass.ctor : tsClass.methods.get(key);
        if (!fn || !fn.branches) continue;
        const types = [...m.types];
        const args = m.types.map((ty, i) => javaValue(ty, inventory, m.elemTypes[i]));
        if (m.kind === 'constructor' && fn.params[0] === '__parent') {
          types.unshift(t.outer);
          args.unshift({ k: 'object', cls: t.outer });
        }
        const map = shapes.get(path);
        const fnKey = `${tsClass.tsName}#${key}`;
        if (!map.has(fnKey)) map.set(fnKey, { branches: new Map(), ambiguous: new Set(), candidates: new Map() });
        const slot = map.get(fnKey);
        let r;
        try {
          r = dispatch(fn, args, c.java, m.kind === 'constructor' ? null : m.name);
        } catch {
          r = { result: 'unverified', detail: '' };
        }
        placeShape(slot, r, types);
      }
    }
  }

  // inherited shapes through a subclass that declares the name again: JSweet's subclass dispatcher must hand each inherited
  // shape to super (an override with a plain method, or a dispatcher without that branch, loses it for the subclass)
  const inheritedChecked = new Set();
  // The parameter types of the inherited method `m` of `ancestor` as the class `sub` binds its superclasses' type parameters
  // (`class Sub extends Base<String>`: Base's `bound(T)` is `bound(java.lang.String)` in Sub), or null when `ancestor` is not a
  // superclass of `sub`. A method of `sub` with those types overrides `m`: javac adds a bridge method with `m`'s erased types,
  // which casts its arguments to the bound types and calls the override (JLS 15.12.4.5), so `m`'s body never runs on a `sub`.
  const boundTypesOf = (sub, ancestor, m) => {
    let bindings = new Map();
    for (let s = javaType(sub); s && s.superclassResolved; ) {
      const next = javaType(s.superclassResolved);
      if (!next) return null;
      const nextBindings = new Map();
      next.typeParams.forEach((p, i) => {
        const raw = s.superclassArgs[i];
        const type = raw != null && s.typeParams.some((q) => q.name === raw) ? bindings.get(raw) : s.superclassArgsResolved[i];
        if (type != null) nextBindings.set(p.name, type);
      });
      if (next.qname === ancestor) return m.params.map((p, i) => (nextBindings.has(p.raw) ? nextBindings.get(p.raw) : m.types[i]));
      bindings = nextBindings;
      s = next;
    }
    return null;
  };
  for (const c of out) {
    const tsClass = tsClasses.get(c.java);
    const t = javaType(c.java);
    if (!tsClass || tsClass.kind !== 'class' || c.adapter !== 'kept') continue;
    for (const a of inventory.ancestorsOf(c.java)) {
      const at = javaType(a);
      const ac = outByClass.get(a);
      if (!at || !ac || ac.adapter !== 'kept') continue;
      for (const m of at.members) {
        if (m.kind !== 'method' || m.access === 'private' || m.static || m.adapter.startsWith('erased')) continue;
        const entry = ac.members.find((x) => x.id === memberId(m));
        if (!entry || entry.scope !== 'wave1' || !tsClass.methods.has(m.name)) continue;
        // the subclass's own shape with the same parameters overrides it, also with the types it binds them to (a bridge)
        if (t.members.some((o) => o.kind === 'method' && o.name === m.name && o.types.join(',') === m.types.join(','))) continue;
        const bound = boundTypesOf(c.java, a, m);
        if (bound && t.members.some((o) => o.kind === 'method' && o.name === m.name && o.types.join(',') === bound.join(','))) continue;
        const key = `${c.java}#${memberId(m)}`;
        if (inheritedChecked.has(key)) continue;
        inheritedChecked.add(key);
        const r = dispatch(tsClass.methods.get(m.name), m.types.map((ty, i) => javaValue(ty, inventory, m.elemTypes[i])), c.java, m.name);
        if (r.result === 'defect') {
          defects.push({ kind: 'inherited-unreachable', member: `${c.java}#${memberId(m)}`, at: `${c.file}:${c.line}`,
            detail: `${memberId(m)} of ${a.slice(PKG_PREFIX.length)} (kept) cannot be called on a ${c.java.slice(PKG_PREFIX.length)}: ${r.detail}` });
        } else if (r.result === 'matched' && r.reached && memberId(r.reached.member) !== memberId(m) && r.reached.member.params.length === m.params.length) {
          shadowing(c, { id: `${memberId(m)} (inherited from ${a.slice(PKG_PREFIX.length)})`, line: c.line }, m, r.reached.member, `${r.label} of ${c.java.slice(PKG_PREFIX.length)}`, 'inherited-unreachable');
        }
      }
    }
  }

  // a form-2 chain must run each kept shape mapped onto it in a branch that certainly takes its Java-typed arguments and that
  // stands for no other overload signature; otherwise the shape is shadowed, as with a JSweet dispatcher
  // (Ruling P) several overload signatures may share a branch, as a Java this(...) chain shares a body, when each stands for its
  // own Java shape (its @java tag, or its best fit, is the shape mapped onto it) and the shapes differ only by trailing
  // parameters (the Java types of one are the first ones of the other): a telescoping group, which the branch's body tells
  // apart by what was passed; shapes of other types on one branch stay shadowed
  const ownShape = (fn, x) => {
    const shape = overloadShape(fn, x.overload, x.c.java, x.entry.kind === 'constructor' ? null : x.m.name);
    return !!shape && memberId(shape.member) === memberId(x.m);
  };
  const telescoping = (a, b) => {
    const [short, long] = a.types.length <= b.types.length ? [a.types, b.types] : [b.types, a.types];
    return short.every((t, i) => t === long[i]);
  };
  for (const [fn, runs] of formTwoRuns) {
    const byBranch = new Map();
    const byOverload = new Map();
    for (const x of runs) {
      // (Ruling Q) form 2 takes one overload signature per kept Java shape: a second shape mapped onto one is reported (a
      // telescoping family on one signature with optional parameters is form 1, with no overload signatures)
      const owner = byOverload.get(x.overload);
      if (owner) {
        defects.push({ kind: 'overload-shared', member: `${x.c.java}#${x.entry.id}`, at: `${x.c.file}:${x.entry.line}`,
          detail: `kept (${x.label}), but overload ${x.overload + 1} of ${x.name} is already the signature of ${memberId(owner.m)}: form 2 takes one overload signature per kept Java shape` });
      } else byOverload.set(x.overload, x);
      if (!x.run) continue;
      if (!x.run.certain) {
        defects.push({ kind: 'shadowed', member: `${x.c.java}#${x.entry.id}`, at: `${x.c.file}:${x.entry.line}`,
          detail: `kept (${x.label}), but branches ${[...x.run.taken].map((b) => b + 1).join(', ')} may take arguments of its Java types: the chain of ${x.name} cannot be shown to run it` });
        continue;
      }
      // every shape already placed on the branch, not only the first (Ruling Q): each pair must be a telescoping one
      if (!byBranch.has(x.run.index)) byBranch.set(x.run.index, []);
      const placed = byBranch.get(x.run.index);
      const clash = placed.find((y) => y.overload !== x.overload && !(telescoping(y.m, x.m) && ownShape(fn, y) && ownShape(fn, x)));
      placed.push(x);
      if (clash) shadowing(x.c, x.entry, x.m, clash.m, `branch ${x.run.index + 1} of ${x.name}, the branch of ${memberId(clash.m)}`);
    }
  }

  // (Ruling P) every overload signature of a form-2 function of a kept class stands for a kept Java shape mapped onto it: a
  // signature none is mapped onto takes arguments no Java shape has
  for (const c of out) {
    const tsClass = tsClasses.get(c.java);
    if (!tsClass || tsClass.kind !== 'class' || c.adapter !== 'kept') continue;
    for (const fn of [tsClass.ctor, ...tsClass.methods.values()]) {
      if (!fn || !fn.overloads) continue;
      if (!fn.chain) {
        // overload signatures over a body that does not start with a form-2 chain: nothing shows that the body runs each Java
        // shape mapped onto them (formTwoChainOf; a JSweet chain, ending in its throw, is not one either)
        const sf = fn.node.getSourceFile();
        const line = sf.getLineAndCharacterOfPosition(fn.node.getStart(sf)).line + 1;
        defects.push({ kind: 'form2-without-chain', at: `${rel(sf)}:${line}`,
          detail: `${fn === tsClass.ctor ? 'the constructor' : fn.name} of ${c.java.slice(PKG_PREFIX.length)} has overload signatures, but its body does not start with an if / else if / else chain ending in a plain else: the Java shapes mapped onto them are not checked` });
      }
      const used = new Set((formTwoRuns.get(fn) || []).map((x) => x.overload));
      // a signature tagged with a Java shape of the class stands for it, a private one included (not listed, so never run)
      const tagged = new Set(tagIndex.has(c.java) ? [...tagIndex.get(c.java).values()].map((e) => e.sig) : []);
      fn.overloads.forEach((sig, i) => {
        if (used.has(i) || tagged.has(sig)) return;
        const sf = sig.node.getSourceFile();
        const line = sf.getLineAndCharacterOfPosition(sig.node.getStart(sf)).line + 1;
        const what = fn === tsClass.ctor ? 'the constructor' : fn.name;
        defects.push({ kind: 'overload-without-shape', at: `${rel(sf)}:${line}`,
          detail: `overload ${i + 1} of ${what} of ${c.java.slice(PKG_PREFIX.length)} stands for no kept Java shape` });
      });
    }
  }

  // shadowing among constructors: two kept shapes reaching the same branch
  for (const c of out) {
    const byBranch = new Map();
    for (const e of c.members) {
      if (e.kind !== 'constructor' || !/^(branch|overload) \d+$/.test(e.ts || '') || e.adapter.startsWith('erased')) continue;
      if (!byBranch.has(e.ts)) byBranch.set(e.ts, []);
      byBranch.get(e.ts).push(e.id);
    }
    for (const [branch, ids] of byBranch) {
      for (const id of ids.slice(1)) {
        const e = c.members.find((x) => x.id === id);
        shadowing(c, e, javaMemberById(c.java, id), javaMemberById(c.java, ids[0]), `${branch}, the branch of ${ids[0]}`);
      }
    }
  }

  // --- 2. call sites ---
  const dispatcherNames = new Map();
  for (const c of tsClasses.values()) for (const [name, m] of c.methods) if ((m.branches || refactored(m)) && !m.static) {
    if (!dispatcherNames.has(name)) dispatcherNames.set(name, []);
    dispatcherNames.get(name).push(c.qname);
  }
  const wave1Name = (q, name) => {
    for (const a of [q, ...inventory.ancestorsOf(q)]) {
      const cls = invByClass.get(a);
      if (cls && cls.members.some((m) => m.kind === 'method' && m.scope === 'wave1' && m.id.startsWith(name + '('))) return true;
    }
    return false;
  };
  const dispatchTargets = new Set();
  for (const c of tsClasses.values()) {
    const fns = [c.ctor, ...c.methods.values()].filter((f) => f && f.branches);
    for (const f of fns) for (const b of f.branches) { const t = branchTarget(b.body); if (t) dispatchTargets.add(t.node); }
  }

  function valueOfType(type, depth = 0) {
    if (depth > 4) return V.unknown;
    // the polymorphic `this` type and other type parameters: their constraint (the class itself for `this`)
    if (type.flags & ts.TypeFlags.TypeParameter) {
      const constraint = checker.getBaseConstraintOfType(type);
      if (!constraint || constraint === type) return V.unknown;
      type = constraint;
    }
    const f = type.flags;
    if (f & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) return V.unknown;
    // a value of a TS enum (a Java enum): a number that remembers its enum
    if (f & ts.TypeFlags.EnumLike) {
      const base = f & ts.TypeFlags.EnumLiteral && !(f & ts.TypeFlags.Union) ? checker.getBaseTypeOfLiteralType(type) : type;
      const q = qnameOfSymbol(base.symbol || type.symbol);
      return q ? { k: 'number', enum: q } : V.number;
    }
    if (type.isUnion()) return { k: 'unknown', union: type.types.map((u) => valueOfType(u, depth + 1)) };
    if (f & ts.TypeFlags.NumberLike) return V.number;
    if (f & ts.TypeFlags.StringLike) return V.string;
    if (f & ts.TypeFlags.BooleanLike) return V.boolean;
    if (f & ts.TypeFlags.Null) return V.nul;
    if (f & (ts.TypeFlags.Undefined | ts.TypeFlags.Void)) return V.undef;
    if (checker.isArrayType(type) || checker.isTupleType(type)) {
      const args = checker.getTypeArguments(type);
      return { k: 'array', elem: args.length ? valueOfType(args[0], depth + 1) : V.unknown, ...(checker.isTupleType(type) && args.length === 0 ? { empty: true } : {}) };
    }
    if (f & ts.TypeFlags.Object) {
      if (type.getCallSignatures().length) return V.fn;
      const symbol = type.getSymbol() || type.aliasSymbol;
      const q = qnameOfSymbol(symbol);
      if (q) {
        const k = tsClasses.get(q).kind;
        if (k === 'class') return { k: 'object', cls: q };
        if (k === 'interface') return { k: 'object', iface: q };
      }
      if (symbol && symbol.name === 'Object') return { k: 'object', cls: 'java.lang.Object' };
      // a class declared for the core in a declaration file (UserPreferences, written in JS): its Java name when it has one
      if (symbol && symbol.name && symbol.name !== '__type' && symbol.name !== '__object') return { k: 'object', cls: world.resolveClass(symbol.name) || checker.getFullyQualifiedName(symbol) };
      return V.nonnull;
    }
    return V.unknown;
  }
  function enclosingClassQ(node) {
    for (let p = node.parent; p; p = p.parent) if (ts.isClassDeclaration(p) && declToQname.has(p)) return declToQname.get(p);
    return null;
  }
  // the enclosing instance of a JSweet inner class (`__parent`): the class whose namespace holds it
  const outerOf = (q) => {
    if (!q) return null;
    const outer = q.slice(0, q.lastIndexOf('.'));
    return tsClasses.has(outer) && tsClasses.get(outer).kind === 'class' ? outer : null;
  };
  /** The core class an expression designates as a receiver when the checker cannot tell (`this.__parent`, `__parent`). */
  function receiverClass(expr, depth = 0) {
    const e = unwrap(expr);
    if (depth > MAX_DEPTH) return null;
    if (e.kind === ts.SyntaxKind.ThisKeyword) return enclosingClassQ(e);
    if (ts.isIdentifier(e) && e.text === '__parent') return outerOf(enclosingClassQ(e));
    if (ts.isPropertyAccessExpression(e) && e.name.text === '__parent') return outerOf(receiverClass(e.expression, depth + 1));
    const value = valueOfArg(e, depth + 1);
    if (value && value.k === 'object' && value.iface && (tsClasses.has(value.iface) || inventory.index.has(value.iface))) return value.iface;
    return value && value.k === 'object' && value.cls && (tsClasses.has(value.cls) || inventory.index.has(value.cls)) ? value.cls : null;
  }
  /** The declared type of a member (a method's return type, a property's type) of a core class or its superclasses. */
  function memberType(q, name) {
    for (let c = q; c; c = superOf.get(c)) {
      const cls = tsClasses.get(c);
      if (!cls || !cls.node.members) continue;
      for (const m of cls.node.members) {
        if (m.name && ts.isIdentifier(m.name) && m.name.text === name && m.type
          && (ts.isMethodDeclaration(m) || ts.isPropertyDeclaration(m) || ts.isMethodSignature(m) || ts.isPropertySignature(m))) {
          return checker.getTypeFromTypeNode(m.type);
        }
      }
    }
    return null;
  }
  /**
   * The Java type of a field (`count` null) or of the result of a method call with `count` arguments, declared in the Java
   * class q or its superclasses; null when unknown or when the shapes of that count disagree. JSweet renames some private
   * fields `__<qualified_class>_<field>`.
   */
  function javaMemberType(q, name, count) {
    const field = name.replace(/^__com_eteks_sweethome3d_\w+?_([A-Z]\w*?)_(?=[a-z])/, '');
    for (const a of [q, ...inventory.ancestorsOf(q)]) {
      const t = inventory.index.get(a);
      if (!t) continue;
      if (count === null) {
        const f = t.fields.find((x) => x.name === field);
        if (f) return { type: f.type, elem: f.elemType || null };
      } else {
        const shapes = t.members.filter((m) => m.kind === 'method' && m.name === name && m.returnType
          && (m.params.length === count || (m.params.length && m.params[m.params.length - 1].varargs && count >= m.params.length - 1)));
        const types = new Set(shapes.map((m) => `${m.returnType}<${m.returnElem || ''}>`));
        if (types.size === 1) return { type: shapes[0].returnType, elem: shapes[0].returnElem || null };
        if (types.size > 1) return null;
      }
    }
    return null;
  }
  // the value a parameter has inside a dispatcher branch: the union of the candidate kinds its own tests accept
  const constraintCache = new Map();
  const constraintOf = (fnNode, branchIndex, paramIndex) => {
    const key = `${fnNode.pos}:${branchIndex}:${paramIndex}`;
    if (constraintCache.has(key)) return constraintCache.get(key);
    const branches = dispatcherOf(fnNode.body);
    const params = fnNode.parameters.map((p) => p.name.getText());
    const name = params[paramIndex];
    const conjuncts = [];
    const flat = (e) => { e = unwrap(e); if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) { flat(e.left); flat(e.right); } else conjuncts.push(e); };
    flat(branches[branchIndex].test);
    const mentions = (e) => { let found = false; const v = (n) => { if (ts.isIdentifier(n) && n.text === name) found = true; ts.forEachChild(n, v); }; v(e); return found; };
    const own = conjuncts.filter(mentions);
    let value = V.unknown;
    if (own.length) {
      const candidates = [V.number, V.string, V.boolean, V.nul, V.undef, { k: 'array', elem: V.unknown }];
      const visit = (n) => {
        if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.InstanceOfKeyword) {
          const q = world.resolveClass(unwrap(n.right).getText());
          if (q) candidates.push({ k: 'object', cls: q });
          else if (!['Array', 'Object'].includes(unwrap(n.right).getText())) candidates.push({ k: 'object', cls: unwrap(n.right).getText() });
          else if (unwrap(n.right).getText() === 'Object') candidates.push({ k: 'object', cls: 'java.lang.Object' });
        }
        if (ts.isStringLiteral(n) && n.text.startsWith(PKG_PREFIX)) candidates.push({ k: 'object', iface: n.text });
        ts.forEachChild(n, visit);
      };
      own.forEach(visit);
      for (const base of candidates.slice()) if (base.k !== 'undefined' && base.k !== 'null' && base.k !== 'array') candidates.push({ k: 'array', elem: base });
      candidates.push({ k: 'array', elem: { k: 'array', elem: V.number } });
      const accepted = candidates.filter((cand) => own.every((e) => evaluate(e, { [name]: cand }, params, world) === YES));
      if (accepted.length === 1) value = accepted[0];
      else if (accepted.length > 1) value = { k: 'unknown', union: accepted };
    }
    constraintCache.set(key, value);
    return value;
  };
  // the dispatcher branch (function node, branch index) an expression sits in, innermost first
  const enclosingBranch = (node) => {
    for (let p = node.parent, child = node; p; child = p, p = p.parent) {
      if ((ts.isConstructorDeclaration(p) || ts.isMethodDeclaration(p)) && p.body) {
        const branches = dispatcherOf(p.body);
        if (!branches) return null;
        const i = branches.findIndex((b) => b.body === child || (b.body.pos <= node.pos && node.end <= b.body.end));
        return i >= 0 ? { fn: p, branch: i } : null;
      }
    }
    return null;
  };
  /**
   * The Java shape a TS function (or one branch of its dispatcher) stands for: the kept constructor whose Java types reach
   * that branch, the shape a mangled name or a branch target names, or the only kept shape of a plain function.
   */
  const javaShapeOf = (fn, branchIndex) => {
    const q = declToQname.get(fn.parent);
    if (!q) return null;
    const parentOffset = fn.parameters.length && fn.parameters[0].name.getText() === '__parent' ? 1 : 0;
    let member = null;
    if (ts.isConstructorDeclaration(fn)) {
      const c = outByClass.get(q);
      const kept = c ? c.members.filter((x) => x.kind === 'constructor' && !x.adapter.startsWith('erased')) : [];
      const entry = branchIndex === null ? (kept.length === 1 ? kept[0] : null) : kept.find((x) => x.ts === `branch ${branchIndex + 1}`);
      member = entry ? javaMemberById(q, entry.id) : null;
    } else if (fn.name && ts.isIdentifier(fn.name)) {
      const name = fn.name.text;
      const isStatic = !!(ts.getCombinedModifierFlags(fn) & ts.ModifierFlags.Static);
      if (name.includes('$')) { const r = shapeOfMangled(q, name); member = r && r.member; }
      else if (branchIndex !== null) {
        const target = branchTarget(dispatcherOf(fn.body)[branchIndex].body);
        const r = target && target.name.includes('$') ? shapeOfMangled(q, target.name) : null;
        member = r && r.member;
      } else { const r = shapeOfPlain(q, name, fn.parameters.length, isStatic); member = r && r.member; }
    }
    return member ? { member, parentOffset } : null;
  };
  const javaParamValue = (fn, branchIndex, paramIndex) => {
    const shape = javaShapeOf(fn, branchIndex);
    if (!shape) return null;
    const i = paramIndex - shape.parentOffset;
    if (i < 0 || i >= shape.member.types.length) return null;
    return javaValue(shape.member.types[i], inventory, shape.member.elemTypes[i]);
  };
  const valueOfArg = (arg, depth = 0) => {
    const e = unwrap(arg);
    if (depth < MAX_DEPTH) {
      // `__args[i]` and the parameters of a dispatcher, read inside one of its branches: the Java type of the shape the
      // branch stands for, else what the branch's own tests accept
      const at = (ts.isElementAccessExpression(e) && ts.isIdentifier(e.expression) && e.expression.text === '__args' && ts.isNumericLiteral(e.argumentExpression))
        || ts.isIdentifier(e) ? enclosingBranch(e) : null;
      if (at) {
        if (ts.isElementAccessExpression(e)) {
          const i = Number(e.argumentExpression.text);
          return javaParamValue(at.fn, at.branch, i) || constraintOf(at.fn, at.branch, i);
        }
        const symbol = checker.getSymbolAtLocation(e);
        const decl = symbol && symbol.valueDeclaration;
        if (decl && ts.isParameter(decl) && decl.parent === at.fn) {
          const i = at.fn.parameters.indexOf(decl);
          return javaParamValue(at.fn, at.branch, i) || constraintOf(at.fn, at.branch, i);
        }
        // a local of type any that JSweet initialised from an argument or a constant (`let width: any = __args[6]`)
        if (decl && ts.isVariableDeclaration(decl) && decl.initializer && decl.type && decl.type.kind === ts.SyntaxKind.AnyKeyword) {
          return valueOfArg(decl.initializer, depth + 1);
        }
      }
    }
    if (e.kind === ts.SyntaxKind.NullKeyword) return V.nul;
    if (ts.isIdentifier(e) && e.text === 'undefined') return V.undef;
    if (ts.isArrayLiteralExpression(e) && e.elements.length === 0) return { k: 'array', elem: V.unknown, empty: true };
    if (ts.isNewExpression(e)) {
      const q = qnameOfSymbol(checker.getSymbolAtLocation(e.expression));
      if (q && tsClasses.get(q).kind === 'class') return { k: 'object', cls: q };
      if (e.expression.getText() === 'Array') return { k: 'array', elem: V.unknown };
    }
    if (ts.isSpreadElement(e)) return null;
    // a parameter typed any of a plain (not dispatched) core function: the Java type of its shape
    if (depth < MAX_DEPTH && ts.isIdentifier(e) && (checker.getTypeAtLocation(e).flags & ts.TypeFlags.Any)) {
      const symbol = checker.getSymbolAtLocation(e);
      const decl = symbol && symbol.valueDeclaration;
      if (decl && ts.isParameter(decl) && (ts.isConstructorDeclaration(decl.parent) || ts.isMethodDeclaration(decl.parent))
        && decl.parent.body && !dispatcherOf(decl.parent.body)) {
        const v = javaParamValue(decl.parent, null, decl.parent.parameters.indexOf(decl));
        if (v) return v;
      }
    }
    // a member typed any by JSweet (a field or method of a type it erased, such as UserPreferences, or read through
    // `this.__parent`): the type the TS declares in the receiver's class, else the type the Java declares
    if (depth < MAX_DEPTH) {
      const access = ts.isCallExpression(e) ? unwrap(e.expression) : e;
      if (ts.isPropertyAccessExpression(access) && access.name.text !== '__parent' && (checker.getTypeAtLocation(e).flags & ts.TypeFlags.Any)) {
        const recvType = checker.getTypeAtLocation(access.expression);
        const q = recvType.flags & ts.TypeFlags.Any ? receiverClass(access.expression, depth + 1) : (() => {
          const v = valueOfType(recvType);
          const c = v.k === 'object' ? v.cls || v.iface : null;
          return c && (tsClasses.has(c) || inventory.index.has(c)) ? c : null;
        })();
        if (q) {
          const declared = memberType(q, access.name.text);
          if (declared && !(declared.flags & ts.TypeFlags.Any)) return valueOfType(declared);
          const java = javaMemberType(q, access.name.text, ts.isCallExpression(e) ? e.arguments.length : null);
          if (java) return javaValue(java.type, inventory, java.elem);
        }
      }
      if (ts.isIdentifier(e) && e.text === '__parent') {
        const q = outerOf(enclosingClassQ(e));
        if (q) return { k: 'object', cls: q };
      }
      if (ts.isPropertyAccessExpression(e) && e.name.text === '__parent') {
        const q = receiverClass(e);
        if (q) return { k: 'object', cls: q };
      }
    }
    // `list[0]` of a value known to be an array; an element of a tuple (a rest parameter of tuple shapes, `args[2]`) is read below
    // by its own static type, as a tuple's value holds the type of its first member only
    const tupleTyped = (t) => checker.isTupleType(t) || (t.isUnion() && t.types.every((u) => checker.isTupleType(u)));
    if (depth < MAX_DEPTH && ts.isElementAccessExpression(e) && ts.isNumericLiteral(e.argumentExpression)
        && !tupleTyped(checker.getTypeAtLocation(e.expression))) {
      const base = valueOfArg(e.expression, depth + 1);
      if (base && base.k === 'array' && base.elem && base.elem.k !== 'unknown') return base.elem;
      if (base && base.union) return { k: 'unknown', union: base.union.map((u) => (u.k === 'array' ? u.elem || V.unknown : u.k === 'null' ? V.unknown : V.unknown)) };
    }
    // the static type, with the type assertions the code wrote (`<DoorOrWindow><any>piece` is a DoorOrWindow)
    let typed = arg;
    while (ts.isParenthesizedExpression(typed)) typed = typed.expression;
    const value = valueOfType(checker.getTypeAtLocation(typed));
    if (value.k === 'unknown' && !value.union && typed !== e) return valueOfType(checker.getTypeAtLocation(e));
    return value;
  };

  function kindText(v) {
    if (!v) return '...';
    if (v.union) return [...new Set(v.union.map(kindText))].join('|');
    if (v.k === 'object') return (v.cls || v.iface || 'object').replace(/^com\.eteks\.sweethome3d\.\w+\./, '');
    if (v.k === 'array') return `${v.elem && v.elem.k !== 'unknown' ? kindText(v.elem) : ''}[]`;
    return v.k === 'unknown' ? '?' : v.k;
  }
  /**
   * How a declared TS parameter type (its abstract value; null: no type) takes an argument of a Java type (javaValue): -1 not
   * at all, 1 it accepts it, 2 it is exactly that type.
   */
  function acceptance(d, j) {
    if (!d) return 1;
    if (d.union) return Math.max(-1, ...d.union.map((u) => acceptance(u, j)));
    switch (d.k) {
      case 'unknown': case 'nonnull': return 1;
      case 'number': return j.k !== 'number' ? -1 : d.enum ? (j.enum === d.enum ? 2 : -1) : j.enum ? 1 : 2;
      case 'string': case 'boolean': return j.k === d.k ? 2 : -1;
      case 'function': return j.k === 'function' || (j.k === 'object' && j.iface) ? 1 : -1;
      case 'array': {
        if (j.k !== 'array') return -1;
        if (!d.elem || d.elem.k === 'unknown' || !j.elem || j.elem.k === 'unknown') return 1;
        return acceptance(d.elem, j.elem);
      }
      case 'object': {
        if (d.cls === 'java.lang.Object') return j.k === 'object' && j.cls === 'java.lang.Object' ? 2 : 1;
        if (j.k !== 'object') return -1;
        if (d.cls && j.cls) {
          // a library class is declared by its TS name (TS_NAMES), the Java argument by its Java one
          const dc = javaNameOf(d.cls, tsNames);
          if (dc === j.cls) return 2;
          if (world.isCoreClass(dc) && world.isCoreClass(j.cls)) return world.isSubclass(j.cls, dc) ? 1 : -1;
          if (world.javaClass(dc) && world.javaClass(j.cls)) return world.javaSubtype(j.cls, dc) ? 1 : -1;
          return dc.endsWith('.' + j.cls) || j.cls.endsWith('.' + dc) ? 2 : -1;
        }
        if (d.iface && j.iface) return j.iface === d.iface ? 2 : world.ifaceExtends(j.iface, d.iface) ? 1 : -1;
        if (d.iface && j.cls) return (world.isCoreClass(j.cls) ? world.implementsIface(j.cls, d.iface) : world.javaSubtype(j.cls, d.iface)) ? 1 : -1;
        if (d.cls && j.iface) return -1;
        return 1;
      }
      default: return -1;
    }
  }
  /** True when an argument value certainly is not of the declared type (a number for a string, a string for a Wall, ...). */
  function clashes(arg, declared) {
    if (!arg || arg.union || declared.union) return false;
    const prims = ['number', 'string', 'boolean'];
    if (prims.includes(arg.k) && prims.includes(declared.k)) return arg.k !== declared.k;
    if (prims.includes(arg.k)) return declared.k === 'array' || (declared.k === 'object' && declared.cls !== 'java.lang.Object' && !!(declared.cls || declared.iface));
    if (arg.k === 'array') return prims.includes(declared.k) || (declared.k === 'object' && !!declared.cls && declared.cls !== 'java.lang.Object');
    if (arg.k === 'object' && arg.cls && world.isCoreClass(arg.cls)) {
      if (prims.includes(declared.k) || declared.k === 'array') return true;
      if (declared.k === 'object' && declared.cls && world.isCoreClass(declared.cls)) return !world.isSubclass(arg.cls, declared.cls) && !world.isSubclass(declared.cls, arg.cls);
    }
    return false;
  }
  const calls = { matched: 0, defect: 0, unverified: 0, direct: 0, byName: 0 };
  const unverified = [];
  const callCount = new Map();
  // a call site's key without its line (the committed inventory must not move when unrelated lines do): its file, the
  // innermost named function around it, its text without comments and spaces, and its rank among the checked calls of
  // that text in that function
  const occurrences = new Map();
  const siteOf = (node) => {
    const file = rel(node.getSourceFile());
    const fn = enclosingFunctionName(node);
    const call = normalizeCode(node.getText());
    const k = `${file}\0${fn}\0${call}`;
    const occurrence = (occurrences.get(k) || 0) + 1;
    occurrences.set(k, occurrence);
    return { file, function: fn, call, occurrence };
  };
  const record = (reachedKey, node, r, what, values, extra = {}) => {
    const site = siteOf(node);
    if (values && r.result !== 'matched') r = { ...r, detail: `${r.detail}; arguments: (${values.map(kindText).join(', ')})` };
    if (r.result === 'matched') {
      calls.matched++;
      if (reachedKey) callCount.set(reachedKey, (callCount.get(reachedKey) || 0) + 1);
    } else if (r.result === 'defect') {
      calls.defect++;
      const at = where(node);
      defects.push({ kind: 'call', at, site, detail: r.detail, ...extra, ...(live(at) ? {} : { live: false }) });
    } else {
      calls.unverified++;
      const at = where(node);
      unverified.push({ at, site, detail: r.detail, ...extra, ...(live(at) ? {} : { live: false }) });
    }
  };
  const shortCall = (node) => node.getText().replace(/\s+/g, ' ').slice(0, 160);
  const ctorKey = (q, r) => {
    // the Java constructor a matched branch stands for: the kept shape whose Java types reach that branch
    const c = outByClass.get(q);
    if (!c) return null;
    const label = r.label;
    // the kept shape of that branch; else an erased one the TS has (restored after the conversion: CatalogDoorOrWindow's 20)
    const e = c.members.find((m) => m.kind === 'constructor' && m.ts === label && !m.adapter.startsWith('erased'))
      || c.members.find((m) => m.kind === 'constructor' && m.ts === label);
    return e ? `${q}#${e.id}` : null;
  };
  const checkCtorCall = (q, args, node) => {
    const cls = tsClasses.get(q);
    if (!cls || cls.kind !== 'class') return;
    const values = args.map((a) => valueOfArg(a));
    if (values.includes(null)) { record(null, node, { result: 'unverified', detail: 'spread argument' }, shortCall(node)); return; }
    let r;
    let owner = q;
    // a class without its own constructor runs its superclass's
    while (!tsClasses.get(owner).ctor && superOf.get(owner)) owner = superOf.get(owner);
    const ctor = tsClasses.get(owner).ctor;
    if (!ctor) r = values.length === 0 ? { result: 'matched', label: 'implicit' } : { result: 'defect', detail: `${values.length} argument(s), the class has no constructor` };
    else r = dispatch(ctor, values, owner, null, 0, node);
    if (r.result === 'matched' && !ctor) { const c = outByClass.get(q); const e = c && c.members.find((m) => m.kind === 'constructor' && m.implicit); record(e ? `${q}#${e.id}` : null, node, r, shortCall(node), values); return; }
    const key = r.result !== 'matched' ? null : r.reached ? `${r.reached.owner}#${memberId(r.reached.member)}`
      : ctor.overloads ? null : !ctor.branches ? plainCtorKey(owner, values.length) : ctorKey(owner, r);
    record(key, node, r, shortCall(node), values);
  };
  const plainCtorKey = (q, n) => {
    const c = outByClass.get(q);
    const e = c && c.members.filter((m) => m.kind === 'constructor' && !m.adapter.startsWith('erased'));
    if (!e || !e.length) return null;
    const exact = e.filter((m) => javaMemberById(q, m.id).params.length === n);
    return `${q}#${(exact[0] || e[0]).id}`;
  };
  /**
   * The outcome of a method call with argument values `values` on a receiver of class q (null: unknown), or null when the
   * call is not audited (not a core method, or not a wave-1 name): { r: dispatch result, key: the reached member's key }.
   * `byName`: the method is named by a string (an action), so a missing method is a defect whatever the name.
   */
  const evalMethodCall = (q, name, values, receiverKnown, isStatic = false, byName = false, site = null) => {
    if (!receiverKnown) {
      const owners = [...tsClasses.values()].filter((c) => c.kind === 'class' && c.methods.has(name) && !c.methods.get(name).static).map((c) => c.qname);
      if (byName && !owners.length) return { r: { result: 'unverified', detail: `the receiver has no known type, and no core class has a method ${name}` } };
      if (!dispatcherNames.has(name)) return byName ? { r: { result: 'matched' } } : null;
      // every core class with an instance method of that name, dispatched or plain, may be the receiver
      const results = owners.map((o) => dispatch(tsClasses.get(o).methods.get(name), values, o, name, 0, site));
      if (results.every((r) => r.result === 'matched')) return { r: { result: 'matched' } };
      return { r: { result: 'unverified', detail: `the receiver has no known type; ${name} dispatches in ${owners.map((o) => o.slice(PKG_PREFIX.length)).join(', ')}: ${results.map((r) => r.result).join(', ')}` } };
    }
    const cls = tsClasses.get(q);
    if (!cls) return null;
    if (cls.kind === 'interface') {
      // a call through an interface type: every core class implementing it that declares the method
      const impls = [...tsClasses.values()].filter((c) => c.kind === 'class' && ifacesOfClass(c.qname).includes(q) && tsMethod(c.qname, name));
      if (!wave1Name(q, name) && !byName && !impls.some((c) => refactored(tsMethod(c.qname, name).method))) return null;
      const results = impls.map((c) => { const f = tsMethod(c.qname, name); return dispatch(f.method, values, f.owner, name, 0, site); });
      if (!results.length) return byName ? { r: { result: 'defect', detail: `no class implementing ${q.slice(PKG_PREFIX.length)} has a method ${name}` } } : null;
      if (results.every((r) => r.result === 'matched')) return { r: { result: 'matched' } };
      if (results.every((r) => r.result === 'defect')) return { r: { result: 'defect', detail: results[0].detail + ` (every class implementing ${q.slice(PKG_PREFIX.length)})` } };
      return { r: { result: 'unverified', detail: `through interface ${q.slice(PKG_PREFIX.length)}: ${impls.map((c, i) => `${c.qname.slice(PKG_PREFIX.length)} ${results[i].result}`).join(', ')}` } };
    }
    const found = tsMethod(q, name, isStatic);
    if (byName && !found) return { r: { result: 'defect', detail: `no method ${name} on ${q.slice(PKG_PREFIX.length)} or its superclasses: the action throws` } };
    if (!wave1Name(q, name) && !(found && refactored(found.method))) return byName && found ? { r: { result: 'matched' } } : null;
    if (!found) return null;
    let r = dispatch(found.method, values, found.owner, name, 0, site);
    // a plain number reaching a shape that takes a Java enum (also a number in JS): Java would have chosen the shape
    // with the numeric parameter, which the TS never runs (TextStyle.deriveStyle(float) / deriveStyle(Alignment))
    if (r.result === 'matched' && r.reached) {
      const R = r.reached.member;
      const wrong = values.findIndex((v, i) => v && v.k === 'number' && !v.enum && !v.union && R.types[i]
        && inventory.index.has(R.types[i]) && inventory.index.get(R.types[i]).kind === 'enum' && inventory.index.get(R.types[i]).adapter === 'kept'
        && !R.types[i].endsWith('Property'));
      if (wrong >= 0) r = { result: 'defect', detail: `argument ${wrong + 1} is a number, not a ${R.types[wrong].slice(R.types[wrong].lastIndexOf('.') + 1)}, but the TS runs ${memberId(R)}` };
    }
    const key = r.result === 'matched' && r.reached ? `${r.reached.owner}#${memberId(r.reached.member)}` : null;
    return { r, key };
  };
  const checkMethodCall = (q, name, args, node, receiverKnown, isStatic = false, byName = false) => {
    const values = args.map((a) => valueOfArg(a));
    const extra = byName ? { via: `action: ${name}` } : {};
    if (byName) calls.byName++;
    if (values.includes(null)) { record(null, node, { result: 'unverified', detail: 'spread argument' }, shortCall(node), null, extra); return; }
    if (name.includes('$')) {
      // a direct call of a JSweet implementation (`deriveStyle$float(...)`): a defect once stage 2 has removed it
      const gone = mangledGone(receiverKnown ? q : null, name);
      if (gone) record(null, node, { result: 'defect', detail: gone }, shortCall(node), values, extra);
      else calls.direct++;
      return;
    }
    const out = evalMethodCall(q, name, values, receiverKnown, isStatic, byName, node);
    if (out) record(out.key || null, node, out.r, shortCall(node), values, extra);
  };
  // a receiver of a union type (x: Base | Sub): the call is dispatched in each class of the union
  const checkUnionMethodCall = (owners, name, args, node) => {
    const values = args.map((a) => valueOfArg(a));
    if (values.includes(null)) { record(null, node, { result: 'unverified', detail: 'spread argument' }, shortCall(node)); return; }
    const outs = owners.map((o) => evalMethodCall(o.q, name, values, true, o.isStatic, false, node)).filter(Boolean);
    if (!outs.length) return;
    if (outs.every((o) => o.r.result === 'matched')) {
      record(null, node, { result: 'matched' }, shortCall(node), values);
      for (const o of outs) if (o.key) callCount.set(o.key, (callCount.get(o.key) || 0) + 1);
    } else if (outs.every((o) => o.r.result === 'defect')) record(null, node, outs[0].r, shortCall(node), values);
    else record(null, node, { result: 'unverified', detail: `the receiver is one of ${owners.map((o) => o.q.slice(PKG_PREFIX.length)).join(', ')}: ${outs.map((o) => o.r.result).join(', ')}` }, shortCall(node), values);
  };

  // `pane.createAction(type, preferences, controller, "method", parameters...)` and
  // `pane.createToggleAction(type, selected, group, preferences, controller, "method", parameters...)` (HomePane.js)
  function byNameAction(n, name) {
    const at = name === 'createAction' ? 2 : 4;
    const method = n.arguments[at + 1];
    if (!method || !ts.isStringLiteralLike(method) || !n.arguments[at]) return null;
    return { controller: n.arguments[at], method: method.text, parameters: [...n.arguments].slice(at + 2) };
  }
  for (const f of all) {
    if (f.path.endsWith('.d.ts')) continue;
    const sf = sourceFile(f.path);
    const visit = (n) => {
      if (ts.isNewExpression(n)) {
        const q = qnameOfSymbol(checker.getSymbolAtLocation(n.expression));
        if (q) checkCtorCall(q, n.arguments ? [...n.arguments] : [], n);
      } else if (ts.isCallExpression(n) && !dispatchTargets.has(n)) {
        const callee = n.expression;
        if (callee.kind === ts.SyntaxKind.SuperKeyword) {
          const owner = enclosingClassQ(n);
          const sup = owner && superOf.get(owner);
          if (sup) checkCtorCall(sup, [...n.arguments], n);
        } else if (ts.isElementAccessExpression(callee) && ts.isStringLiteralLike(callee.argumentExpression)) {
          // `catalog['delete'](piece)` (a name JS reserves): the method of that name on the receiver
          const q = receiverClass(callee.expression);
          if (q && tsClasses.has(q)) checkMethodCall(q, callee.argumentExpression.text, [...n.arguments], n, true);
          else checkMethodCall(null, callee.argumentExpression.text, [...n.arguments], n, false);
        } else if (ts.isPropertyAccessExpression(callee)) {
          const name = callee.name.text;
          const recv = callee.expression;
          if ((name === 'call' || name === 'apply') && n.arguments.length && n.arguments[0].kind === ts.SyntaxKind.ThisKeyword) {
            if (name === 'call') {
              // Class.call(this, ...): a constructor call; Class.prototype.m.call(this, ...): a method call
              const q = qnameOfSymbol(checker.getSymbolAtLocation(recv));
              if (q && tsClasses.get(q).kind === 'class') { checkCtorCall(q, [...n.arguments].slice(1), n); ts.forEachChild(n, visit); return; }
              const r = unwrap(recv);
              if (ts.isPropertyAccessExpression(r) && ts.isPropertyAccessExpression(r.expression) && r.expression.name.text === 'prototype') {
                const owner = qnameOfSymbol(checker.getSymbolAtLocation(r.expression.expression));
                if (owner) { checkMethodCall(owner, r.name.text, [...n.arguments].slice(1), n, true); ts.forEachChild(n, visit); return; }
              }
            }
          } else if (recv.kind === ts.SyntaxKind.SuperKeyword) {
            const owner = enclosingClassQ(n);
            const sup = owner && superOf.get(owner);
            if (sup) checkMethodCall(sup, name, [...n.arguments], n, true);
          } else if ((name === 'createAction' || name === 'createToggleAction') && byNameAction(n, name)) {
            // HomePane's actions: ResourceAction.actionPerformed runs controller[method].apply(controller, parameters)
            const { controller, method, parameters } = byNameAction(n, name);
            const q = receiverClass(controller);
            if (q && tsClasses.has(q)) checkMethodCall(q, method, parameters, n, true, false, true);
            else checkMethodCall(null, method, parameters, n, false, false, true);
          } else {
            const symbol = checker.getSymbolAtLocation(callee.name);
            const owners = [];
            for (const d of (symbol && symbol.declarations) || []) {
              const q = d.parent && declToQname.get(d.parent);
              if (q && !owners.some((o) => o.q === q)) owners.push({ q, isStatic: !!(ts.getCombinedModifierFlags(d) & ts.ModifierFlags.Static) });
            }
            if (owners.length > 1) checkUnionMethodCall(owners, name, [...n.arguments], n);
            else if (owners.length === 1) checkMethodCall(owners[0].q, name, [...n.arguments], n, true, owners[0].isStatic);
            else if (!symbol || !symbol.declarations) {
              const recvType = checker.getTypeAtLocation(recv);
              if (recvType.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) {
                const q = receiverClass(recv);
                if (q) checkMethodCall(q, name, [...n.arguments], n, true, false);
                else checkMethodCall(null, name, [...n.arguments], n, false);
              } else if (name.includes('$')) {
                // a typed receiver whose type no longer declares the name: a removed JSweet implementation (stage 2)
                const v = valueOfType(recvType);
                const q = v.k === 'object' ? v.cls || v.iface : null;
                checkMethodCall(q && tsClasses.has(q) ? q : null, name, [...n.arguments], n, !!(q && tsClasses.has(q)));
              }
            }
          }
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }

  // --- 3. counts and wave-1 slots ---
  // the most parameters of any method (or function assigned to a property) the sources define under each name, interfaces left out
  const arityOfName = new Map();
  const noteArity = (name, count) => arityOfName.set(name, Math.max(arityOfName.get(name) ?? -1, count));
  for (const sf of program.getSourceFiles()) {
    if (sf.isDeclarationFile) continue;
    const scan = (n) => {
      if (ts.isMethodDeclaration(n) && n.body && n.name) noteArity(n.name.getText(sf), n.parameters.length);
      else if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(n.left)
        && (ts.isFunctionExpression(n.right) || ts.isArrowFunction(n.right))) noteArity(n.left.name.text, n.right.parameters.length);
      else if (ts.isPropertyAssignment(n) && (ts.isFunctionExpression(n.initializer) || ts.isArrowFunction(n.initializer))) {
        noteArity(n.name.getText(sf), n.initializer.parameters.length);
      }
      ts.forEachChild(n, scan);
    };
    scan(sf);
  }
  const implementedArity = (id) => arityOfName.get(id.slice(0, id.indexOf('('))) ?? -1;
  const paramCountOf = (id) => { const list = id.slice(id.indexOf('(') + 1, id.lastIndexOf(')')); return list === '' ? 0 : list.split(',').length; };
  for (const c of out) {
    for (const e of c.members) {
      e.calls = callCount.get(`${c.java}#${e.id}`) || 0;
      if (e.scope !== 'wave1') continue;
      if (c.adapter !== 'kept') {
        // a member of an erased type (HomeController.Update*): no class in the TS, so nothing to test unless a live call reaches it
        if (e.calls === 0) e.exempt = 'erased (type erased), no call reaches it';
        continue;
      }
      if (e.adapter.startsWith('erased') && e.calls === 0) {
        e.exempt = `${e.adapter}, no call reaches it`;
      } else if (e.ts === 'declared' && implementedArity(e.id) < paramCountOf(e.id)) {
        // an interface shape the TypeScript only declares and no class of the TS or JS sources implements (no method of that name takes
        // that many parameters): there is no code to call
        e.exempt = 'declared only, no class implements it';
      } else {
        // kept or replaced, or erased but called (its uses kept by the adapter, or the shape restored in the TS): tested
        e.tests = keepTests.get(`${c.java}#${e.id}`) || [];
        // the hand-kept allowlist of the entries still awaiting their tests (checkRecord: it may only shrink)
        if (keepAwaiting.has(`${c.java}#${e.id}`)) e.awaiting = true;
      }
    }
  }
  unverified.sort((a, b) => compareAt(a.at, b.at));
  defects.sort((a, b) => (a.kind === b.kind ? compareAt(a.at, b.at) : a.kind < b.kind ? -1 : 1));
  return { inventory: { classes: out }, defects, unverified, calls, notes, hierarchy, diagnostics };
}

function compareAt(a, b) {
  const [fa, la] = splitAt(a);
  const [fb, lb] = splitAt(b);
  return fa === fb ? la - lb : fa < fb ? -1 : 1;
}

function splitAt(at) {
  const i = at.lastIndexOf(':');
  return [at.slice(0, i), Number(at.slice(i + 1))];
}

// ---------------------------------------------------------------------------------------------------------------------------
// The repository: reading the sources, writing and checking the inventory
// ---------------------------------------------------------------------------------------------------------------------------

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// the repository whose history holds the Java (bin/check-build runs this script from its copy of the tracked files, which
// has no .git, and points it at the real repository with --git)
let gitDir = ROOT;

function git(args, cwd = gitDir) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
}

/** The Java files and adapters at SOURCE_COMMIT, from git history. */
export function javaSources() {
  const names = git(['ls-tree', '-r', '--name-only', SOURCE_COMMIT, JAVA_ROOT + 'com/eteks/sweethome3d/']).split('\n').filter(Boolean);
  const java = names.filter((n) => CORE_PACKAGES.some((p) => n.startsWith(`${JAVA_ROOT}com/eteks/sweethome3d/${p}/`) && !n.slice(`${JAVA_ROOT}com/eteks/sweethome3d/${p}/`.length).includes('/')) && n.endsWith('.java'))
    .map((path) => ({ path, text: git(['show', `${SOURCE_COMMIT}:${path}`]) }));
  // every other type of the source tree, by name only (imports of tools, j3d, ... resolve to them)
  const extraTypes = names.filter((n) => n.endsWith('.java')).map((n) => n.slice(JAVA_ROOT.length, -'.java'.length).replace(/\//g, '.'));
  const adapters = ADAPTER_FILES.map((f) => ({ path: ADAPTER_DIR + f, text: git(['show', `${SOURCE_COMMIT}:${ADAPTER_DIR}${f}`]) }));
  return { java, extraTypes, adapters };
}

/**
 * The kept Java shapes each overload dispatcher of the core stands for, for the set-aside checker (bin/lib/set-aside.mjs):
 * Map(<repo-relative .ts path> -> Map(`<TS class>#<constructor | name | static:name>` -> {branches: Map(<1-based branch> ->
 * [<Java parameter types, aligned with the TS parameters>, ...]), ambiguous: Set(<branch>) | 'all', candidates: Map(<branch> ->
 * [<Java parameter types>, ...]), unplaced?: true}). A shape the audit's dispatcher cannot place for sure makes the branches it names (or the
 * whole dispatcher) ambiguous, and is a candidate of each branch it names (refined 2026-11-25, Ruling O); `unplaced` when a kind
 * of a shape's union argument reached no branch (placeShape). The Java is read from
 * <git>'s history (default the repo root); the TS from <tree>. The inventory file is not touched.
 */
export function dispatchShapes({ tree = ROOT, git: repo = null } = {}) {
  const saved = gitDir;
  if (repo) gitDir = repo;
  try {
    const { java, extraTypes, adapters } = javaSources();
    const inventory = buildInventory({ java, adapters, extraTypes });
    const scripts = scriptSources({ tree });
    return dispatchShapesOf({ inventory, ts: scripts.ts, js: scripts.js, shipped: scripts.shipped });
  } finally {
    gitDir = saved;
  }
}

/**
 * The branch numbers a dispatch detail names, in either wording: `branch 3`, `branches 1, 2` ("branches 1, 2 may take it before
 * branch 3" gives [1, 2, 3]); none when it names none.
 */
export function branchesNamed(detail) {
  return [...String(detail || '').matchAll(/\bbranch(?:es)? (\d+(?:, \d+)*)/g)].flatMap((x) => x[1].split(', ').map(Number));
}

/**
 * Records in <slot> (one dispatcher's entry of dispatchShapes) the dispatch result <r> of a kept Java shape of parameter types
 * <types>: a match at each branch its label names; a doubt at each branch it may reach (`maybes`, else the branches its detail
 * names: each such branch ambiguous, with the shape among its candidates, Ruling O), or at any branch when it names none
 * (`ambiguous` becomes 'all' and stays so: a later doubt naming branches changes nothing); and `unplaced: true` once a shape's
 * result says a kind of its union argument reached no branch (dispatch), which keeps the operands of an empty branch real.
 */
export function placeShape(slot, r, types) {
  if (r.result === 'matched') {
    for (const n of [...String(r.label || '').matchAll(/(?:^| \| )branch (\d+)/g)].map((x) => Number(x[1]))) {
      if (!slot.branches.has(n)) slot.branches.set(n, []);
      slot.branches.get(n).push(types);
    }
  } else if (r.result === 'unverified') {
    // every branch the shape may reach: `maybes` when dispatch lists them, else the branches its detail names
    const named = r.maybes === 'all' ? [] : r.maybes || branchesNamed(r.detail);
    if (named.length) {
      for (const n of named) {
        if (slot.ambiguous !== 'all') slot.ambiguous.add(n);
        // the shape may reach each branch its doubt names: that branch's candidates (Ruling O)
        if (!slot.candidates.has(n)) slot.candidates.set(n, []);
        slot.candidates.get(n).push(types);
      }
    } else slot.ambiguous = 'all';
  }
  if (r.unplaced) slot.unplaced = true;
}

/** dispatchShapes on given sources: an inventory (buildInventory) and the TS and JS files auditTypeScript takes. */
export function dispatchShapesOf({ inventory, ts: tsFiles, js = [], shipped = null }) {
  const shapes = new Map();
  auditTypeScript({ inventory, ts: tsFiles, js, shipped, shapes });
  return shapes;
}

/**
 * The diagnostics of a generated record that fail --check: a `@java` tag naming no Java shape, and a tuple overload the audit
 * cannot read as one Java shape (docs/AUDIT.md).
 */
export function checkProblems(record) {
  return (record.diagnostics || []).filter((d) => /: @java |: tuple overload: /.test(d));
}

/** The TS of the core (in the build's order, declaration files included) and the hand-written JS, from a tree or a commit. */
export function scriptSources({ tree = ROOT, at = null, repo = gitDir } = {}) {
  const read = at ? (p) => git(['show', `${at}:${p}`], repo) : (p) => readFileSync(join(tree, p), 'utf8');
  const list = at ? (dir) => git(['ls-tree', '--name-only', `${at}:${dir}`], repo).split('\n').filter(Boolean)
    : (dir) => readdirSync(join(tree, dir));
  // every project of the table PROJECTS (core-files.mjs), in build order, its files read where the config exists (a commit before a project has no such
  // config; the logic project's config was sh3djs/tsconfig.core.json before the page-code wave, P1-T1: a commit before the rename has the old name).
  // The ES floor declarations are listed by every project: once
  const configs = list('sh3djs');
  const projectConfig = (project) => {
    const name = project.config.slice('sh3djs/'.length);
    if (configs.includes(name)) return name;
    return project.name === 'logic' && configs.includes('tsconfig.core.json') ? 'tsconfig.core.json' : null;
  };
  const listed = PROJECTS.map(projectConfig).filter((name) => name !== null).flatMap((name) => JSON.parse(read(`sh3djs/${name}`)).files);
  const tsFiles = [...new Set(listed)].map((f) => ({ path: 'sh3djs/' + f, text: read('sh3djs/' + f) }));
  const js = list('sh3djs/src').filter((f) => f.endsWith('.js')).sort().map((f) => ({ path: 'sh3djs/src/' + f, text: read('sh3djs/src/' + f) }));
  // the hand-written files the build ships: those bin/lib/build-dist.mjs names
  const buildDist = read('bin/lib/build-dist.mjs');
  const shipped = new Set(js.map((f) => f.path).filter((p) => {
    const name = p.slice('sh3djs/src/'.length);
    return buildDist.includes(`'${name}'`) || buildDist.includes(`src/${name}`) || buildDist.includes(`"${name}"`);
  }));
  // a converted page file listed in the logic project is compiled into the bundle first: its calls are live like the core's (P1-T2)
  for (const f of tsFiles) if (f.path.startsWith('sh3djs/src/') && !f.path.startsWith('sh3djs/src/core/') && !f.path.endsWith('.d.ts')) shipped.add(f.path);
  return { ts: tsFiles, js, shipped };
}

/** A call-site entry's key in the committed file (no line): file, enclosing function, normalised call, occurrence. */
export const siteKey = (e) => `${e.file}\0${e.function}\0${e.call}\0${e.occurrence}`;

/**
 * The hand-edited parts of a committed inventory, which --write keeps: each wave-1 entry's `tests` (references to the tests
 * that call it) and `awaiting` (the allowlist of the entries still waiting for their tests), and each unverified call's
 * `resolved` (why it reaches the right shape) and `tests`.
 */
export function editsOf(record) {
  const keepTests = new Map();
  const keepAwaiting = new Set();
  const keepResolved = new Map();
  if (!record) return { keepTests, keepAwaiting, keepResolved };
  for (const c of record.classes) {
    for (const m of c.members) {
      if (Array.isArray(m.tests)) keepTests.set(`${c.java}#${m.id}`, m.tests);
      if (m.awaiting === true) keepAwaiting.add(`${c.java}#${m.id}`);
    }
  }
  for (const u of record.unverified) {
    if (u.resolved !== undefined || u.tests !== undefined) keepResolved.set(siteKey(u), { resolved: u.resolved, tests: u.tests });
  }
  return { keepTests, keepAwaiting, keepResolved };
}

function existingEdits(root) {
  const path = join(root, INVENTORY_PATH);
  return editsOf(existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null);
}

/** The inventory file's content: the Java inventory, the adapter rules applied, the TS audit, the call-site report. */
/**
 * A call-site entry as committed: its stable key (file, enclosing function, normalised call text, occurrence) and no line,
 * so that editing unrelated lines of the core leaves the file unchanged; `withLines` keeps `at` (file:line) for --report.
 */
function committedCallEntry(entry, withLines) {
  if (!entry.site) return entry;
  const { at, site, ...rest } = entry;
  return { ...(rest.kind ? { kind: rest.kind } : {}), file: site.file, function: site.function, call: site.call, occurrence: site.occurrence,
    ...Object.fromEntries(Object.entries(rest).filter(([k]) => k !== 'kind')), ...(withLines ? { at } : {}) };
}

function compareSites(a, b) {
  const ka = [a.kind || '', a.file || a.at || '', a.function || '', a.call || a.member || '', String(a.occurrence || 0).padStart(4, '0')].join('\0');
  const kb = [b.kind || '', b.file || b.at || '', b.function || '', b.call || b.member || '', String(b.occurrence || 0).padStart(4, '0')].join('\0');
  return ka < kb ? -1 : ka > kb ? 1 : 0;
}

export function generate({ tree = ROOT, at = null, edits = existingEdits(ROOT), withLines = false } = {}) {
  const { keepTests, keepAwaiting, keepResolved } = edits;
  const { java, extraTypes, adapters } = javaSources();
  const inventory = buildInventory({ java, adapters, extraTypes });
  const scripts = scriptSources({ tree, at });
  // the classes of the core: the Java types of the TS files (nested ones included)
  const coreTypes = new Set(scripts.ts.filter((f) => javaPackageOfTs(f.path)).map((f) => `${javaPackageOfTs(f.path)}.${f.path.slice(f.path.lastIndexOf('/') + 1, -3)}`));
  const audit = auditTypeScript({ inventory, ts: scripts.ts, js: scripts.js, keepTests, keepAwaiting, shipped: scripts.shipped });
  const topOf = (q) => { let t = inventory.index.get(q); while (t && t.outer) t = inventory.index.get(t.outer); return t ? t.qname : q; };
  const classes = audit.inventory.classes.filter((c) => coreTypes.has(topOf(c.java)));
  // the Java top-level types the adapter keeps must be exactly the TS files
  const keptTop = inventory.classes.filter((c) => !inventory.index.get(c.java).outer && c.adapter === 'kept').map((c) => c.java).sort();
  const tsTop = [...coreTypes].sort();
  const classSetDiff = { keptWithoutTs: keptTop.filter((q) => !coreTypes.has(q)), tsWithoutKept: tsTop.filter((q) => !keptTop.includes(q)) };
  const summary = summarize(classes, audit, new Set([...keepResolved].filter(([, v]) => typeof v.resolved === 'string').map(([k]) => k)));
  return {
    '//': `Generated by bin/lib/java-signatures.mjs (npm run audit:signatures) from the Java and upstream's JSweet adapters at ${SOURCE_COMMIT} and the core's TypeScript; docs/AUDIT.md explains each field. Edit only the "tests" arrays and "awaiting" flags of the members and the "resolved" and "tests" of the unverified calls (docs/AUDIT.md, "The record check").`,
    source: { commit: SOURCE_COMMIT, adapters: adapters.map((a) => a.path) },
    rules: {
      ...inventory.rules.cite,
      erased: inventory.rules.erased.map((r) => `${r.pattern} (${r.at})`),
      keepUses: inventory.rules.keepUses.map((r) => `${r.pattern} (${r.at})`),
      replaced: inventory.rules.replaced.map((r) => `${r.pattern} (${r.at})`),
      keepLists: inventory.rules.keepLists,
    },
    summary,
    classSet: classSetDiff,
    defects: audit.defects.map((d) => committedCallEntry(d, withLines)).sort(compareSites),
    unverified: audit.unverified.map((u) => committedCallEntry(u, withLines)).map((u) => {
      // the hand classification of the call (checkRecord: a live unverified call must have one), kept by its key
      const kept = keepResolved.get(siteKey(u));
      return kept ? { ...u, ...(kept.resolved !== undefined ? { resolved: kept.resolved } : {}), ...(kept.tests !== undefined ? { tests: kept.tests } : {}) } : u;
    }).sort(compareSites),
    hierarchy: audit.hierarchy,
    notes: audit.notes.sort((a, b) => (a.member < b.member ? -1 : a.member > b.member ? 1 : 0)),
    diagnostics: [...inventory.diagnostics, ...audit.diagnostics],
    classes: classes.map((c) => ({ ...c, members: c.members })).sort((a, b) => (a.java < b.java ? -1 : 1)),
  };
}

function summarize(classes, audit, resolvedSites) {
  const members = classes.flatMap((c) => c.members.map((m) => ({ ...m, classAdapter: c.adapter })));
  const count = (f) => members.filter(f).length;
  const wave1 = members.filter((m) => m.scope === 'wave1');
  return {
    classes: classes.length,
    classesKept: classes.filter((c) => c.adapter === 'kept').length,
    members: members.length,
    constructors: count((m) => m.kind === 'constructor'),
    methods: count((m) => m.kind === 'method'),
    kept: count((m) => m.adapter === 'kept'),
    erased: count((m) => m.adapter.startsWith('erased')),
    replaced: count((m) => m.adapter.startsWith('replaced')),
    wave1: wave1.length,
    wave1Kept: wave1.filter((m) => m.classAdapter === 'kept' && !m.adapter.startsWith('erased')).length,
    wave1Erased: wave1.filter((m) => m.adapter.startsWith('erased')).length,
    exempt: count((m) => m.exempt !== undefined),
    // the wave-1 entries that need tests; of them, those with a test reference, and the allowlist still awaiting theirs
    testSlots: count((m) => Array.isArray(m.tests)),
    tested: count((m) => Array.isArray(m.tests) && m.tests.length > 0),
    awaiting: count((m) => m.awaiting === true),
    later: count((m) => m.scope === 'later'),
    callsMatched: audit.calls.matched,
    callsDefect: audit.calls.defect,
    callsUnverified: audit.calls.unverified,
    callsByName: audit.calls.byName,
    defects: audit.defects.filter((d) => d.live !== false).length,
    defectsNotLive: audit.defects.filter((d) => d.live === false).length,
    unverifiedLive: audit.unverified.filter((u) => u.live !== false).length,
    unverifiedResolved: audit.unverified.filter((u) => resolvedSites.has(siteKey(u.site))).length,
  };
}

/** The file's text: pretty JSON, except that each member, defect, unverified call and note stays on one line (a diff then
 * shows one line per changed entry). */
export function serialize(record) {
  const one = (v) => JSON.stringify(v);
  const list = (items, indent) => (items.length ? `[\n${items.map((x) => indent + '  ' + one(x)).join(',\n')}\n${indent}]` : '[]');
  const lines = ['{'];
  const keys = Object.keys(record);
  keys.forEach((k, i) => {
    const v = record[k];
    let text;
    if (k === 'classes') {
      text = `[\n${v.map((c) => {
        const head = Object.entries(c).filter(([key]) => key !== 'members').map(([key, val]) => `    ${one(key)}: ${one(val)}`);
        return `  {\n${head.join(',\n')},\n    "members": ${list(c.members, '    ')}\n  }`;
      }).join(',\n')}\n]`;
    } else if (Array.isArray(v)) text = list(v, '  ');
    else text = JSON.stringify(v, null, 2).replace(/\n/g, '\n  ');
    lines.push(`  ${one(k)}: ${text}${i < keys.length - 1 ? ',' : ''}`);
  });
  lines.push('}');
  return lines.join('\n') + '\n';
}

/** The path of the list of the tests the last `npm test` run passed (tests/unit/support/test-names-reporter.mjs). */
export const TEST_NAMES_PATH = '.coverage/test-names.json';

const describeSite = (u) => `${u.file} (in ${u.function}) ${u.call.length > 100 ? u.call.slice(0, 100) + '...' : u.call}${u.occurrence > 1 ? ` (occurrence ${u.occurrence})` : ''}`;

/**
 * The record check (docs/AUDIT.md, "The record check"): the gates on the committed inventory that its regeneration cannot
 * decide. Returns { errors, notes }; any error fails `npm test`.
 *  - every wave-1 entry that needs tests (`tests` array) either names at least one test, or is on the allowlist
 *    (`awaiting: true`) with no test; `awaiting` is only allowed on such an entry;
 *  - each test reference is {"file": <repo-relative test file>, "test": <exact title>}, and the last run passed a test of
 *    that title in that file (`testNames`: file -> titles, a subtest as "parent > child");
 *  - with `allowlists` (readAllowlistHistory: the allowlist of every committed version of the inventory since the commit that
 *    introduced it): the allowlist only shrinks, every entry on it is on each of them, so a growth that was committed keeps
 *    failing until the test is written (null: no git history, the check is skipped with a note);
 *  - no live defect;
 *  - every live unverified call has `resolved` (a non-empty reason, written by hand after reading the call); its optional
 *    `tests` are checked like the members' references.
 */
export function checkRecord(record, { testNames = null, allowlists = null } = {}) {
  const errors = [];
  const notes = [];
  const checkReferences = (refs, what) => {
    if (!Array.isArray(refs)) { errors.push(`${what}: "tests" must be an array`); return; }
    for (const ref of refs) {
      const shape = ref !== null && typeof ref === 'object' && !Array.isArray(ref) && Object.keys(ref).sort().join() === 'file,test'
        && typeof ref.file === 'string' && typeof ref.test === 'string' && ref.file !== '' && ref.test !== '';
      if (!shape) { errors.push(`${what}: a test reference must be {"file": "tests/unit/...", "test": "<exact title>"}, found ${JSON.stringify(ref)}`); continue; }
      if (!testNames) continue;
      const titles = testNames.get(ref.file);
      if (!titles) errors.push(`${what}: ${ref.file} ran no test (missing file, or not under tests/unit/**/*.test.mjs)`);
      else if (!titles.has(ref.test)) errors.push(`${what}: ${ref.file} has no passing test named ${JSON.stringify(ref.test)}`);
    }
  };
  if (!allowlists) notes.push('no git history here: the check that the allowlist only shrinks is skipped (bin/check-build runs it with --git)');
  // the totals, recounted from the members: the stored summary is never trusted
  const totals = { testSlots: 0, tested: 0, awaiting: 0, exempt: 0 };
  for (const c of record.classes) {
    for (const m of c.members) {
      const what = `${c.java}#${m.id}`;
      if (Array.isArray(m.tests)) { totals.testSlots++; if (m.tests.length > 0) totals.tested++; }
      if (m.awaiting === true) totals.awaiting++;
      if (m.exempt !== undefined) totals.exempt++;
      if (m.awaiting !== undefined && m.awaiting !== true) errors.push(`${what}: "awaiting" must be true or absent`);
      if (m.scope === 'wave1' && c.adapter === 'kept' && !Array.isArray(m.tests) && (typeof m.exempt !== 'string' || m.exempt === '')) {
        errors.push(`${what}: wave 1 has neither a "tests" array nor an "exempt" reason`);
        continue;
      }
      if (!Array.isArray(m.tests)) {
        if (m.awaiting !== undefined) errors.push(`${what}: on the allowlist ("awaiting") but it needs no test (${m.exempt !== undefined ? 'exempt' : `scope ${m.scope}`})`);
        continue;
      }
      checkReferences(m.tests, what);
      if (m.awaiting === true) {
        if (m.tests.length) errors.push(`${what}: has a test now, take it off the allowlist (remove "awaiting")`);
        const without = allowlists ? allowlists.find((a) => !a.awaiting.has(what)) : undefined;
        if (without) errors.push(`${what}: added to the allowlist ("awaiting"), which may only shrink: it is not on the allowlist of ${without.rev.slice(0, 12)}; write its test instead`);
      } else if (!m.tests.length) {
        errors.push(`${what}: wave 1 needs a test reference or an exemption, and it is not on the allowlist`);
      }
    }
  }
  for (const d of record.defects) {
    if (d.live !== false) errors.push(`live defect: ${d.kind}${d.member ? ' ' + d.member : ''}${d.call ? ' ' + describeSite(d) : ''}: ${d.detail}`);
  }
  for (const u of record.unverified) {
    if (u.tests !== undefined) checkReferences(u.tests, `unverified call ${describeSite(u)}`);
    if (u.resolved !== undefined && (typeof u.resolved !== 'string' || !u.resolved.trim())) errors.push(`unverified call ${describeSite(u)}: "resolved" must be a non-empty reason`);
    else if (u.resolved === undefined && u.live !== false) errors.push(`unverified call not classified: ${describeSite(u)}: ${u.detail}; read the call and add "resolved": "<why it reaches the right shape>"`);
  }
  return { errors, notes, totals };
}

/** The commit that introduced the allowlist (`awaiting`): its history starts there (readAllowlistHistory). */
export const ALLOWLIST_SINCE = '166f82b';

/**
 * The allowlist of every committed version of the inventory since <since> (included), newest first, read from the git
 * repository <dir>: [{rev, awaiting: Set of "class#member"}]. Throws when the history cannot be read (an unknown <since>, a
 * shallow clone): the check is then not skipped silently.
 */
export function readAllowlistHistory(dir, since = ALLOWLIST_SINCE, path = INVENTORY_PATH) {
  const run = (args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
  let revs;
  try {
    revs = run(['log', '--format=%H', `${since}^..HEAD`, '--', path]).split('\n').filter(Boolean);
  } catch (e) {
    throw new Error(`the allowlist history cannot be read from ${dir} (git log ${since}^..HEAD -- ${path}): ${String(e.stderr || e.message).trim()}`);
  }
  return revs.map((rev) => ({ rev, awaiting: editsOf(JSON.parse(run(['show', `${rev}:${path}`]))).keepAwaiting }));
}

/**
 * What the last run's reporter wrote (tests/unit/support/test-names-reporter.mjs): {passed: Map file -> Set of titles,
 * testFiles: Map file -> sha256}. Throws on another shape.
 */
export function readTestNames(path) {
  const data = JSON.parse(readFileSync(path, 'utf8'));
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (!isObject(data) || !isObject(data.passed) || !isObject(data.testFiles) || Object.keys(data).length !== 2) {
    throw new Error(`${path}: not {testFiles, passed} as the reporter writes it`);
  }
  const passed = new Map(Object.entries(data.passed).map(([file, titles]) => {
    if (!Array.isArray(titles) || titles.some((t) => typeof t !== 'string')) throw new Error(`${path}: ${file} is not a list of titles`);
    return [file, new Set(titles)];
  }));
  const testFiles = new Map(Object.entries(data.testFiles).map(([file, digest]) => {
    if (typeof digest !== 'string') throw new Error(`${path}: the entry of ${file} is not a digest`);
    return [file, digest];
  }));
  return { passed, testFiles };
}

/** Why the titles of a run whose test files had these digests cannot be trusted for the tree at <root> (empty: they can). */
export function staleTestNames(testFiles, root) {
  const now = testFileDigests(root);
  const out = [];
  for (const [file, digest] of now) {
    if (!testFiles.has(file)) out.push(`${file} is not in the run`);
    else if (testFiles.get(file) !== digest) out.push(`${file} changed since the run`);
  }
  for (const file of testFiles.keys()) if (!now.has(file)) out.push(`${file} was in the run and is gone`);
  return out.sort();
}

function main(argv) {
  const opt = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : null; };
  if (opt('--git')) gitDir = resolve(opt('--git'));
  // a @java tag naming no Java shape, or a tuple overload the audit cannot read, fails --write (after writing) and --check, whatever
  // the committed file says
  const tagProblems = (record) => {
    const problems = checkProblems(record);
    for (const p of problems) console.error(`java-signatures: ${p}`);
    if (problems.length) console.error(`${problems.length} @java tag(s) naming no Java shape of their class, or tuple overload(s) the audit cannot read (docs/AUDIT.md, "Refactored overload families")`);
    return problems.length;
  };
  if (argv.includes('--write')) {
    const record = generate();
    writeFileSync(join(ROOT, INVENTORY_PATH), serialize(record));
    const s = JSON.parse(readFileSync(join(ROOT, INVENTORY_PATH), 'utf8')).summary;
    console.log(`${INVENTORY_PATH}: ${s.classes} classes, ${s.wave1} wave-1 entries, ${s.defects} defects (+${s.defectsNotLive} in files the build does not ship), ${s.callsUnverified} unverified calls`);
    return tagProblems(record) ? 1 : 0;
  }
  if (argv.includes('--check')) {
    const tree = resolve(opt('--tree') || ROOT);
    const record = generate({ tree, edits: existingEdits(tree) });
    const expected = serialize(record);
    const actual = readFileSync(join(tree, INVENTORY_PATH), 'utf8');
    if (expected !== actual) {
      console.error(`${INVENTORY_PATH} is not what the sources generate: run npm run audit:signatures and review the diff`);
      return 1;
    }
    return tagProblems(record) ? 1 : 0;
  }
  if (argv.includes('--check-record')) {
    const tree = resolve(opt('--tree') || ROOT);
    if (!opt('--git')) gitDir = tree;
    const record = JSON.parse(readFileSync(join(tree, INVENTORY_PATH), 'utf8'));
    const namesPath = resolve(tree, opt('--names') || TEST_NAMES_PATH);
    if (!existsSync(namesPath)) {
      console.error(`${namesPath} is missing: the record check reads the tests the run passed (run it through npm test)`);
      return 1;
    }
    const names = readTestNames(namesPath);
    const stale = staleTestNames(names.testFiles, tree);
    if (stale.length) {
      for (const why of stale) console.error(`java-signatures: ${why}`);
      console.error(`${namesPath} is from a run of other test files than the tree's: run npm test (or npm run test:suites) first`);
      return 1;
    }
    // the allowlist history needs the repository's history: the tree's own .git (npm test), or --git (bin/check-build's copy)
    const allowlists = existsSync(join(gitDir, '.git')) ? readAllowlistHistory(gitDir) : null;
    const { errors, notes, totals } = checkRecord(record, { testNames: names.passed, allowlists });
    for (const n of notes) console.log(`java-signatures: ${n}`);
    for (const e of errors) console.error(`java-signatures: ${e}`);
    if (errors.length) {
      console.error(`${INVENTORY_PATH}: ${errors.length} record check error(s) (docs/AUDIT.md, "The record check")`);
      return 1;
    }
    const s = record.summary;
    console.log(`java-signatures: record check passed: ${totals.tested} of ${totals.testSlots} wave-1 entries tested, ${totals.awaiting} awaiting, ${totals.exempt} exempt, ${s.unverifiedResolved} unverified calls resolved, no live defect`);
    return 0;
  }
  if (argv.includes('--report')) {
    const record = generate({ at: opt('--at'), withLines: true });
    for (const d of record.defects) console.log(`DEFECT${d.live === false ? ' (not shipped)' : ''} ${d.kind} ${d.at}${d.member ? ' ' + d.member : ''}${d.call ? ` ${d.call} (in ${d.function})` : ''}${d.via ? ` [${d.via}]` : ''}: ${d.detail}`);
    for (const d of record.diagnostics) console.log(`DIAGNOSTIC ${d}`);
    for (const u of record.unverified) console.log(`UNVERIFIED${u.live === false ? ' (not shipped)' : ''} ${u.at} ${u.call} (in ${u.function})${u.via ? ` [${u.via}]` : ''}: ${u.detail}`);
    console.log(JSON.stringify(record.summary));
    return record.summary.defects || checkProblems(record).length ? 1 : 0;
  }
  console.error('usage: node bin/lib/java-signatures.mjs --write | --check [--tree <dir>] [--git <repo>] | --check-record [--tree <dir>] [--names <file>] [--git <repo>] | --report [--at <rev>]');
  return 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
