// bin/lib/core-files.mjs: helpers shared by coverage-record.mjs and strict-check.mjs, which both need them and so must not
// import each other: the core's file list and the strict list's path and reader.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const LIST_PATH = 'sh3djs/strict-files.json';
const LOGIC_CONFIG = 'sh3djs/tsconfig.logic.json';
const BRIDGES_CONFIG = 'sh3djs/tsconfig.bridges.json';
/** The projects whose files the gates read, in build order: each one's config, and the projects it references (their files come first). */
const PROJECTS = [{ name: 'bridges', config: BRIDGES_CONFIG, references: [] }, { name: 'logic', config: LOGIC_CONFIG, references: ['bridges'] }];

/** The core's .ts files under <root>, repo-relative with '/', sorted; the declaration files of types/ are not core code. */
export function coreFiles(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== 'types') walk(p);
      } else if (e.name.endsWith('.ts') && !e.name.endsWith('.d.ts')) {
        out.push(relative(root, p).split(sep).join('/'));
      }
    }
  };
  walk(join(root, 'sh3djs/src/core'));
  return out.sort();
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

/**
 * The logic project's .ts files under <root>, repo-relative with '/', sorted: the core's (coreFiles) and the page files that
 * sh3djs/tsconfig.logic.json lists outside src/core/ (a declaration file is not code). A page file the config does not list is
 * not part of the logic project, so no gate sees it (the view project, when it exists, has its own list).
 */
export function logicFiles(root) {
  let config;
  try {
    config = JSON.parse(readFileSync(join(root, LOGIC_CONFIG), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return coreFiles(root);
    throw e;
  }
  const page = config.files
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts') && !f.startsWith('src/core/'))
    .map((f) => `sh3djs/${f}`);
  return [...coreFiles(root), ...page].sort();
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
 * Every .ts file of every project (declaration files are not code) under <root>, `{ project: 'bridges'|'logic', path }`, repo-relative with
 * '/', the bridges project's first, each project's sorted: the files the strict list, the coverage record and the typing debt cover.
 * `logicFiles` keeps the logic project's alone.
 */
export function projectFiles(root) {
  const bridges = configFiles(root, BRIDGES_CONFIG).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts')).sort();
  return [...bridges.map((path) => ({ project: 'bridges', path })), ...logicFiles(root).map((path) => ({ project: 'logic', path }))];
}

/**
 * The files of a program of `project` ('bridges' or 'logic'): the files of the projects it references, in their order, then its own, a file
 * listed by both once (the ES floor declarations): the declaration files and the sources, repo-relative, in the order tsc reads them.
 */
export function programFiles(root, project) {
  const wanted = PROJECTS.find((p) => p.name === project);
  if (!wanted) throw new Error(`unknown project ${project}`);
  const names = [...wanted.references, wanted.name];
  return [...new Set(names.flatMap((n) => configFiles(root, PROJECTS.find((p) => p.name === n).config)))];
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
