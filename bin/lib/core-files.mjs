// bin/lib/core-files.mjs: helpers shared by coverage-record.mjs and strict-check.mjs, which both need them and so must not
// import each other: the table of projects, their files and the strict list's path and reader.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const LIST_PATH = 'sh3djs/strict-files.json';

/**
 * The table of projects (page-code wave, plan 3b, ruling P3b-B): every tool that walks the projects reads it, in build order. Each
 * project is one tsc config (`config`, whose `files` are the project's files), the projects it `references` (whose declarations it
 * reads, and whose files come first in its program), the page script it is compiled into (`script`, under sh3djs/dist/lib/) and the
 * file tsc writes for it (`outFile`, under the compile directory).
 */
export const PROJECTS = [
  { name: 'bridges', config: 'sh3djs/tsconfig.bridges.json', references: [], script: 'core.min.js', outFile: 'Bridges.js' },
  { name: 'zip', config: 'sh3djs/tsconfig.zip.json', references: [], script: 'zip.min.js', outFile: 'Zip.js' },
  { name: 'recorder', config: 'sh3djs/tsconfig.recorder.json', references: ['bridges', 'zip'], script: 'recorderworker.min.js', outFile: 'Recorder.js' },
  { name: 'logic', config: 'sh3djs/tsconfig.logic.json', references: ['bridges', 'zip', 'recorder'], script: 'sweethome3d.min.js', outFile: 'SweetHome3D.js' },
  { name: 'graphics2d', config: 'sh3djs/tsconfig.graphics2d.json', references: ['bridges', 'zip', 'recorder', 'logic'], script: 'graphics2d.min.js', outFile: 'Graphics2D.js' },
  { name: 'triangulator', config: 'sh3djs/tsconfig.triangulator.json', references: [], script: 'triangulator.min.js', outFile: 'Triangulator.js' },
  { name: 'view', config: 'sh3djs/tsconfig.view.json', references: ['bridges', 'zip', 'recorder', 'logic', 'graphics2d', 'triangulator'], script: 'sweethome3d.min.js', outFile: 'View.js' },
  { name: 'three', config: 'sh3djs/tsconfig.three.json', references: ['bridges', 'zip', 'recorder', 'logic', 'graphics2d', 'triangulator', 'view'], script: 'sweethome3d.min.js', outFile: 'Three.js' },
  { name: 'ui', config: 'sh3djs/tsconfig.ui.json', references: ['bridges', 'zip', 'recorder', 'logic', 'graphics2d', 'triangulator', 'view', 'three'], script: 'sweethome3d.min.js', outFile: 'UI.js' },
];

const isSource = (f) => f.endsWith('.ts') && !f.endsWith('.d.ts');

const projectNamed = (name) => {
  const project = PROJECTS.find((p) => p.name === name);
  if (!project) throw new Error(`unknown project ${name}`);
  return project;
};

/**
 * The core's .ts files under <root> on disk (sh3djs/src/core/, the declaration files of types/ and any other .d.ts excluded), repo-relative with
 * '/', sorted, whether or not a project lists them: a project's files are its config's, not a folder's, so a core file no config lists is in no project.
 */
export function coreFilesOnDisk(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) {
        if (e.name !== 'types') walk(rel);
      } else if (isSource(e.name)) {
        out.push(rel);
      }
    }
  };
  try {
    walk('sh3djs/src/core');
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  return out.sort();
}

/** The list of three.js classes that bin/lib/build-three.mjs bundles: an export list for esbuild, no code of ours, and never loaded by the page as it is. */
const THREE_ENTRY = 'sh3djs/src/three/three-entry.mjs';

/** The JavaScript files under sh3djs/src/ on disk but THREE_ENTRY, repo-relative, sorted: none may be there, the sources are TypeScript only. */
export function scriptFilesOnDisk(root) {
  return readdirSync(join(root, 'sh3djs/src'), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && /\.[cm]?js$/.test(e.name))
    .map((e) => relative(root, join(e.parentPath, e.name)).split(sep).join('/'))
    .filter((f) => f !== THREE_ENTRY)
    .sort();
}

/**
 * The page .ts files under sh3djs/src/ on disk (a subfolder included, src/core/ excluded), repo-relative, sorted, whether or not a
 * project lists them (declaration files excluded).
 */
export function pageFilesOnDisk(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) {
        if (rel !== 'sh3djs/src/core') walk(rel);
      } else if (e.name.endsWith('.ts') && !e.name.endsWith('.d.ts')) {
        out.push(rel);
      }
    }
  };
  walk('sh3djs/src');
  return out.sort();
}

/** The `files` of a project's config, repo-relative; none when the project has no config (a scratch tree of a test). */
function configFiles(root, config) {
  try {
    return JSON.parse(readFileSync(join(root, config), 'utf8')).files.map((f) => `sh3djs/${f}`);
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
}

/**
 * Every .ts file of every project (declaration files are not code) under <root>, `{ project, path }`, repo-relative with '/', the
 * projects in build order (PROJECTS), each project's files in its config's order: the files the strict list, the coverage record and
 * the typing debt cover. A file a config does not list is in no project, whatever folder it is in.
 */
export function projectFiles(root) {
  return PROJECTS.flatMap((p) => configFiles(root, p.config).filter(isSource).map((path) => ({ project: p.name, path })));
}

/**
 * The files of a program of `project`: the files of the projects it references, transitively, in build order, then its own, each
 * once (the ES floor declarations, which every project lists): the declaration files and the sources, repo-relative, in the order
 * tsc reads them.
 */
export function programFiles(root, project) {
  const needed = new Set();
  const add = (name) => {
    const p = projectNamed(name);
    p.references.forEach(add);
    needed.add(name);
  };
  add(project);
  return [...new Set(PROJECTS.filter((p) => needed.has(p.name)).flatMap((p) => configFiles(root, p.config)))];
}

/**
 * The strict list of <root>. Throws a plain message naming the file when it is missing (not a bare ENOENT) or is not valid JSON
 * (not a bare SyntaxError).
 */
export function readList(root) {
  let text;
  try {
    text = readFileSync(join(root, LIST_PATH), 'utf8');
  } catch (e) {
    if (e.code === 'ENOENT') throw new Error(`${LIST_PATH} is missing under ${root}: the strict list must exist (docs/TYPING.md, "The strict list")`);
    throw e;
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${LIST_PATH} under ${root} is not valid JSON: ${e.message} (docs/TYPING.md, "The strict list")`);
  }
}
