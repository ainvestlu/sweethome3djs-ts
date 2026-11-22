#!/usr/bin/env node
// bin/lib/split-core.mjs: one-off split of JSweet's TypeScript output into the editor core's source files (docs/FORK.md,
// "Conversion to TypeScript"). Run once on 2026-11-22; kept in history, deleted once the core is maintained as TypeScript.
//
// Usage: node bin/lib/split-core.mjs <bundle.ts> <bundle.d.ts> <candy typings dir> <out dir>
//   <bundle.ts>, <bundle.d.ts>  JSweet's jsweet/ts/ output
//   <candy typings dir>         jsweet/jsweet.tmp/candies/typings/META-INF/resources/typings
//   <out dir>                   sh3djs/src/core, new or empty (written: model/, viewcontroller/, io/ (tools/ when a class of
//                               that package is in the bundle), types/, zz-static-init.ts)
// It also prints the `files` list for sh3djs/tsconfig.core.json (paths relative to sh3djs/) on stdout.
//
// bundle.ts starts with JSweet's --header (the upstream GPL header with a "DO NOT MODIFY" notice), followed by the top-level
// declarations (column 0: class, abstract class, interface, enum, namespace; `export` optional) and, after the last one, the
// static-initializer calls. Each declaration whose name is a Java file of sh3d/src/com/eteks/sweethome3d/{model,tools,
// viewcontroller,io} starts a file in that package's folder; its doc comment comes with it. Any other declaration (a companion
// `namespace X` after `class X`, or a name with no Java file, such as AspectRatio_$WRAPPER) stays in the file before it. The
// statements after the last declaration go to zz-static-init.ts. Each file = the notice header (JSweet's header, its
// "DO NOT MODIFY" lines replaced by the conversion notice) + the bytes of its slice, never re-decoded.
//
// Exactness check (exit 1 when it fails): the written files read back in list order, each without the notice header,
// concatenated after JSweet's header, give bundle.ts byte for byte.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const NOTICE = ' * Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).\n';
const PACKAGES = ['model', 'tools', 'viewcontroller', 'io'];
const CANDIES = ['j4ts-awtgeom', 'j4ts-swingundo', 'j4ts-batik-svgpathparser', 'bigjs'];
const STATIC_INIT = 'zz-static-init.ts';
const DECLARATION = /^(?:export )?(abstract class|class|interface|enum|namespace) ([A-Za-z_$][\w$]*)/;
const STATIC_CALL = /^[A-Za-z_$][\w$.]*\(\);[ \t]*$/;

function fail(message) {
  console.error(`split-core: ${message}`);
  process.exit(1);
}

const args = process.argv.slice(2);
if (args.length !== 4) fail('usage: split-core.mjs <bundle.ts> <bundle.d.ts> <candy typings dir> <out dir>');
const [bundlePath, declarationsPath, candiesDir, outDir] = args;
const javaRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../sh3d/src/com/eteks/sweethome3d');

// Lines as byte ranges [start, end) of the Buffer, end including the '\n'; text is read as latin1 (one char per byte) only to
// match patterns, never written.
function lines(buffer) {
  const result = [];
  let start = 0;
  while (start < buffer.length) {
    let end = buffer.indexOf(0x0a, start);
    end = end === -1 ? buffer.length : end + 1;
    result.push({ start, end, text: buffer.toString('latin1', start, end).replace(/\n$/, '') });
    start = end;
  }
  return result;
}

// JSweet's header: from the first line '/*' to the first line ' */'. Its "DO NOT MODIFY" line and the line continuing it
// ("with JSweet (http://www.jsweet.org)") become the notice; every other byte is kept.
function splitHeader(buffer, name) {
  const all = lines(buffer);
  if (all[0].text !== '/*') fail(`${name} does not start with JSweet's header`);
  const close = all.findIndex((line) => line.text === ' */');
  if (close < 0) fail(`${name}: JSweet's header is not closed`);
  const headerEnd = all[close].end;
  const doNotModify = all.findIndex((line, i) => i < close && line.text.startsWith(' * DO NOT MODIFY: this source code has been automatically generated from Java'));
  if (doNotModify !== 1 || !/^ \* +with JSweet \(http:\/\/www\.jsweet\.org\) *$/.test(all[2].text)) {
    fail(`${name}: JSweet's header does not have the expected "DO NOT MODIFY" lines`);
  }
  const notice = Buffer.concat([
    buffer.subarray(0, all[1].start),
    Buffer.from(NOTICE, 'latin1'),
    buffer.subarray(all[3].start, headerEnd),
  ]);
  return { header: buffer.subarray(0, headerEnd), notice, bodyStart: headerEnd };
}

const javaPackage = new Map();
for (const pkg of PACKAGES) {
  for (const entry of fs.readdirSync(path.join(javaRoot, pkg))) {
    if (!entry.endsWith('.java')) continue;
    const name = entry.slice(0, -'.java'.length);
    if (javaPackage.has(name)) fail(`${name}.java is in both ${javaPackage.get(name)} and ${pkg}`);
    javaPackage.set(name, pkg);
  }
}

const bundle = fs.readFileSync(bundlePath);
const { header, notice, bodyStart } = splitHeader(bundle, bundlePath);
const all = lines(bundle);
const firstBody = all.findIndex((line) => line.start === bodyStart);

// The start line of the doc comment directly above line i (no blank line between), or i when there is none.
function docCommentStart(i) {
  const above = all[i - 1];
  if (!above) return i;
  if (/^\/\*.*\*\/[ \t]*$/.test(above.text)) return i - 1;
  if (above.text !== ' */') return i;
  let j = i - 2;
  while (j >= firstBody && !all[j].text.startsWith('/*')) {
    if (!/^ \*/.test(all[j].text)) fail(`line ${j + 1}: unexpected text inside the doc comment above line ${i + 1}`);
    j--;
  }
  if (j < firstBody) fail(`line ${i + 1}: the doc comment above it has no start`);
  return j;
}

const files = []; // { name, dir, startLine, attached: [names] }
let lastDeclaration = -1;
for (let i = firstBody; i < all.length; i++) {
  const match = DECLARATION.exec(all[i].text);
  if (!match) continue;
  lastDeclaration = i;
  const [, kind, name] = match;
  const current = files[files.length - 1];
  if (kind === 'namespace' && current !== undefined && current.name === name) {
    current.attached.push(name); // the companion namespace of the class or interface just before
    continue;
  }
  const pkg = javaPackage.get(name);
  if (pkg === undefined) {
    if (files.length === 0) fail(`line ${i + 1}: the first declaration, ${name}, has no Java file`);
    files[files.length - 1].attached.push(name);
    continue;
  }
  if (files.some((file) => file.name === name)) fail(`line ${i + 1}: ${name} declared twice`);
  files.push({ name, dir: pkg, startLine: docCommentStart(i), attached: [] });
}
if (files.length === 0) fail('no declaration found');
if (files[0].startLine !== firstBody) fail(`text between JSweet's header and the first declaration (line ${firstBody + 1})`);

// The static initializers: from the first static call after the last declaration to the end; only static calls and blank
// lines may follow it.
const staticStart = all.findIndex((line, i) => i > lastDeclaration && STATIC_CALL.test(line.text));
if (staticStart < 0) fail('no static initializer after the last declaration');
for (let i = staticStart; i < all.length; i++) {
  if (all[i].text !== '' && !STATIC_CALL.test(all[i].text)) fail(`line ${i + 1}: not a static initializer call in the trailing block`);
}
files.push({ name: STATIC_INIT.replace(/\.ts$/, ''), dir: '', startLine: staticStart, attached: [], fileName: STATIC_INIT });

// Write: types first, then the core files in bundle order, into a new or empty directory (never over existing files)
if (fs.existsSync(outDir) && fs.readdirSync(outDir).length > 0) fail(`${outDir} is not empty: remove it first`);
const list = [];
const typesDir = path.join(outDir, 'types');
fs.mkdirSync(typesDir, { recursive: true });
const declarations = fs.readFileSync(declarationsPath);
const dts = splitHeader(declarations, declarationsPath);
fs.writeFileSync(path.join(typesDir, 'sweethome3djs.d.ts'), Buffer.concat([dts.notice, declarations.subarray(dts.bodyStart)]));
list.push('types/sweethome3djs.d.ts');
for (const candy of CANDIES) {
  const versions = fs.readdirSync(path.join(candiesDir, candy));
  if (versions.length !== 1) fail(`${candy}: expected one version folder, found ${versions.join(', ')}`);
  fs.copyFileSync(path.join(candiesDir, candy, versions[0], 'bundle.d.ts'), path.join(typesDir, `${candy}.d.ts`));
  list.push(`types/${candy}.d.ts`);
}

const coreList = [];
files.forEach((file, k) => {
  const start = all[file.startLine].start;
  const end = k + 1 < files.length ? all[files[k + 1].startLine].start : bundle.length;
  const relative = file.fileName ?? path.join(file.dir, `${file.name}.ts`);
  fs.mkdirSync(path.join(outDir, file.dir), { recursive: true });
  fs.writeFileSync(path.join(outDir, relative), Buffer.concat([notice, bundle.subarray(start, end)]));
  coreList.push(relative);
  list.push(relative);
});

// Exactness check, on the files as written
const parts = [header];
for (const relative of coreList) {
  const written = fs.readFileSync(path.join(outDir, relative));
  if (!written.subarray(0, notice.length).equals(notice)) fail(`${relative} does not start with the notice header`);
  parts.push(written.subarray(notice.length));
}
if (!Buffer.concat(parts).equals(bundle)) fail('exactness check FAILED: the files do not concatenate to bundle.ts');

const attached = files.filter((file) => file.attached.length > 0);
console.error(`split-core: ${coreList.length - 1} core files + ${STATIC_INIT}, ${list.length - coreList.length} declaration files`);
for (const file of attached) {
  const others = file.attached.filter((name) => name !== file.name);
  const companions = file.attached.filter((name) => name === file.name).length;
  console.error(`split-core:   ${file.dir}/${file.name}.ts also holds${companions ? ` ${companions} companion namespace${companions > 1 ? 's' : ''}` : ''}${others.length ? `${companions ? ',' : ''} ${others.join(', ')}` : ''}`);
}
console.error('split-core: exactness check passed: the files, without their notice header, concatenate to bundle.ts byte for byte');
console.log(JSON.stringify(list.map((relative) => `src/core/${relative.split(path.sep).join('/')}`), null, 2));
