// The cases of the 3D piece of furniture (HomePieceOfFurniture3D: page-code wave, plan 5, Task 8) built by the page, mirrored by the Java program of
// tests/unit/fixtures/page/scene3d/java-output.txt (its `runPieces` and `applyPiece` methods).
//
// A case line of scene-cases.txt is `id pieces token...`: the tokens are `key=value` and `--` separates the stages. Stage 0 makes a home (levels, pieces) and builds the
// 3D objects `build=piece:<i>[:nohome],...` names; each later stage applies its tokens to the model and updates every built object, as the 3D view's listeners do
// (the page's `update()` does not wait for a model or a texture: they are let to load after it). Every stage prints the scenes of all the built objects, one after the
// other, each under a `root` line. A stage with `noupdate=1` applies its tokens only.
//
//   lv=<elevation>:<floor thickness>:<height>:<visible>:<viewable>  lset=<i>:visible|viewable:<0|1>  edit3d=1  select=piece:<i>|group:<i>|none
//   piece=<kind>:<model>:<x>,<y>,<width>,<depth>,<height>,<elevation>,<angle>@<level>@<in a group 0|1>   kind: p (a piece), dw (a door or window), light
//   pset=<i>:<name>:<value>  names x y elevation angle pitch roll width depth height visible level mirrored centered color texture shin flags rot model mats transf
//        (texture <xOffset>:<yOffset>:<angle>:<scale>:<width>:<height>[:<fitting area>[:<left to right>[:alpha]]], alpha: the image has a transparent pixel, rot nine numbers or none, flags an integer,
//         mats <name>/<key|->/<color|none>/<texture|none>/<shininess|none>;... , transf <name>=<twelve numbers>;...)
// The models are `missing` (not readable), those of the corpus (`corpus/obj-groups`, `corpus/obj-empty`) and piece-models.mjs (`piece-two`, `piece-window`, `piece-light`).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dumpScene } from './scene-dump.mjs';
import { javaDefaultPreferences } from './test-preferences.mjs';
import { loadCore, pageArray } from './core.mjs';
import { pngOf, stagesOf, TEXTURE_URL } from './builder-cases.mjs';
import { PIECE_KINDS } from './scene-cases.mjs';
import { PIECE_MODELS, pieceModelArchive } from './piece-models.mjs';

const ALPHA_TEXTURE_URL = 'http://scene.test/oracle-texture-alpha.png';

export const modelUrl = (name) => `http://models.test/${name.replace('/', '-')}.zip`;

const colorOf = (text) => (text === 'none' ? null : Number(text));
const flag = (text) => text === '1' || text === 'true';
const floatOrNull = (text) => (text === 'none' ? null : Number(text));

/** Runs what the page scheduled and the requests and images it asked for, until nothing is left. */
export async function settle(page) {
  for (let round = 0; round < 12; round++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.xhr.flush();
    while (page.timers.length > 0) {
      const [callback] = page.timers.shift();
      callback();
      page.xhr.flush();
    }
  }
}

/** The page of the piece cases: the builders named by `application`, the model manager, the textures and the timers (`page.timers`). */
export const piecePage = (application) => loadCore({ application, stubs: ['asyncXMLHttpRequest', 'document', 'canvas', 'getComputedStyle', 'blob', 'setTimeout'] });

/**
 * Runs a case on a page made by piecePage; returns `[{ id, text }]`, one per stage (the text is the dump of the built objects, or an error line).
 * `hooks.afterBuild(roots, home, page, pieces)` runs after stage 0 has built the objects (a test's way to reach them), and `hooks.beforeUpdate(stage)` before each update.
 */
export async function runPieceCase(page, { id, args }, hooks = {}) {
  const stages = stagesOf(args);
  const home = new page.Home();
  const levels = [];
  const pieces = [];
  const groups = [];
  const roots = [];
  const preferences = javaDefaultPreferences(page);
  page.imageFiles.set(TEXTURE_URL, { width: 16, height: 8 });
  // the texture is opaque, as Java's (a transparent texture changes the shape's polygon and transparency attributes: its `alpha` field, the case's ninth)
  page.imageFiles.set(ALPHA_TEXTURE_URL, { width: 16, height: 8 });
  page.xhr.files.set(TEXTURE_URL, await pngOf(16, 8, true));
  page.xhr.files.set(ALPHA_TEXTURE_URL, await pngOf(16, 8));
  const image = new page.URLContent(TEXTURE_URL);
  const alphaImage = new page.URLContent(ALPHA_TEXTURE_URL);
  const level = (text) => (text === 'none' ? null : levels[Number(text)]);
  const known = new Set();
  const modelOf = (name) => {
    // `missing`: a model that cannot be read (the URL has no file, so the page's request answers 404)
    if (!known.has(name) && name !== 'missing') {
      known.add(name);
      page.xhr.files.set(modelUrl(name), pieceModelArchive(name));
    }
    return new page.URLContent(modelUrl(name));
  };
  const textureOf = (text) => {
    if (text === 'none') {
      return null;
    }
    const [xOffset, yOffset, angle, scale, width, height, fitting, leftToRight, alpha] = text.split(':');
    return new page.HomeTexture(new page.CatalogTexture('t', alpha === 'alpha' ? alphaImage : image, Number(width), Number(height)), Number(xOffset), Number(yOffset), Number(angle), Number(scale),
      fitting === '1', leftToRight === undefined || leftToRight === '1');
  };
  const materialsOf = (text) => (text === 'none' ? null : pageArray(page, text.split(';').map((one) => {
    if (one === 'null') {
      return null;
    }
    const [name, key, color, texture, shininess] = one.split('/');
    return new page.HomeMaterial(name, key === '-' ? null : key, colorOf(color), textureOf(texture), floatOrNull(shininess));
  })));
  const transformationsOf = (text) => (text === 'none' ? null : pageArray(page, text.split(';').map((one) => {
    const [name, numbers] = one.split('=');
    const n = numbers.split(',').map(Number);
    return new page.Transformation(name, pageArray(page, [n.slice(0, 4), n.slice(4, 8), n.slice(8, 12)]));
  })));

  function apply(key, value) {
    const at = value.split('@');
    switch (key) {
      case 'lv': {
        const [elevation, thickness, height, visible, viewable] = value.split(':');
        const made = new page.Level(`L${levels.length}`, Number(elevation), Number(thickness), Number(height));
        home.addLevel(made);
        made.setVisible(flag(visible));
        made.setViewable(flag(viewable));
        levels.push(made);
        return;
      }
      case 'edit3d': preferences.setEditingIn3DViewEnabled(flag(value)); return;
      case 'lset': {
        const [i, name, x] = value.split(':');
        const made = levels[Number(i)];
        if (name === 'visible') {
          made.setVisible(flag(x));
        } else {
          made.setViewable(flag(x));
        }
        return;
      }
      case 'build': case 'noupdate': return;
      case 'power': home.getEnvironment().setSubpartSizeUnderLight(Number(value)); return;
      case 'select': {
        const [kind, index] = value.split(':');
        home.setSelectedItems(kind === 'none' ? [] : [(kind === 'group' ? groups : pieces)[Number(index)]]);
        return;
      }
      case 'piece': {
        const [kind, modelName, numbers] = at[0].split(':');
        const [x, y, width, depth, height, elevation, angle] = numbers.split(',').map(Number);
        const model = modelOf(modelName);
        let piece;
        if (kind === 'dw') {
          const catalog = new page.CatalogDoorOrWindow(null, 'Door', null, null, null, null, null, null, null, model, width, depth, height, elevation, 1, true,
            page.PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE, 1, 0, false, true, pageArray(page, []), null, false, null, null, true, true, true, null, null, null, null);
          piece = new page.HomeDoorOrWindow(catalog);
        } else if (kind === 'light') {
          const catalog = new page.CatalogLight(null, 'Light', null, null, null, null, null, null, null, model, width, depth, height, elevation, 0, true,
            pageArray(page, [new page.LightSource(0.5, 0.5, 0.5, 0xFFFFFF)]), null, null, false, null, null, true, true, true, true, null, null, null);
          piece = new page.HomeLight(catalog);
        } else {
          const catalog = new page.CatalogPieceOfFurniture(null, 'Piece', null, null, null, null, null, null, null, model, width, depth, height, elevation, 1, true,
            null, null, false, null, null, true, true, true, true, null, null, null, null);
          piece = new page.HomePieceOfFurniture(catalog);
        }
        piece.setX(x);
        piece.setY(y);
        piece.setAngle(angle);
        if (at.length > 2 && at[2] === '1') {
          const group = new page.HomeFurnitureGroup([piece], 'g');
          home.addPieceOfFurniture(group);
          group.setLevel(level(at[1] ?? 'none'));
          groups.push(group);
        } else {
          home.addPieceOfFurniture(piece);
        }
        piece.setLevel(level(at[1] ?? 'none'));
        pieces.push(piece);
        return;
      }
      case 'pset': {
        const [i, name, ...rest] = value.split(':');
        const x = rest.join(':');
        const piece = pieces[Number(i)];
        switch (name) {
          case 'x': piece.setX(Number(x)); return;
          case 'y': piece.setY(Number(x)); return;
          case 'elevation': piece.setElevation(Number(x)); return;
          case 'angle': piece.setAngle(Number(x)); return;
          case 'pitch': piece.setPitch(Number(x)); return;
          case 'roll': piece.setRoll(Number(x)); return;
          case 'width': piece.setWidth(Number(x)); return;
          case 'depth': piece.setDepth(Number(x)); return;
          case 'height': piece.setHeight(Number(x)); return;
          case 'visible': piece.setVisible(flag(x)); return;
          case 'level': piece.setLevel(level(x)); return;
          case 'mirrored': piece.setModelMirrored(flag(x)); return;
          case 'centered': piece.setModelCenteredAtOrigin(flag(x)); return;
          case 'color': piece.setColor(colorOf(x)); return;
          case 'texture': piece.setTexture(textureOf(x)); return;
          case 'shin': piece.setShininess(floatOrNull(x)); return;
          case 'flags': piece.setModelFlags(Number(x)); return;
          case 'rot': {
            const n = x === 'none' ? null : x.split(',').map(Number);
            piece.setModelRotation(n === null ? null : pageArray(page, [n.slice(0, 3), n.slice(3, 6), n.slice(6, 9)]));
            return;
          }
          case 'model': piece.setModel(modelOf(x)); return;
          case 'mats': piece.setModelMaterials(materialsOf(x)); return;
          case 'transf': piece.setModelTransformations(transformationsOf(x)); return;
          default:
        }
        break;
      }
      default:
    }
    throw new Error(`piece-cases: unknown key ${key}`);
  }

  const results = [];
  for (let stage = 0; stage < stages.length; stage++) {
    try {
      let update = true;
      for (const [key, value] of stages[stage]) {
        update = update && key !== 'noupdate';
        apply(key, value);
      }
      if (stage === 0) {
        for (const [key, value] of stages[0]) {
          if (key === 'build') {
            for (const one of value.split(',')) {
              const [, index, option] = one.split(':');
              roots.push(option === 'nohome'
                ? new page.HomePieceOfFurniture3D(pieces[Number(index)], null, false)
                : new page.HomePieceOfFurniture3D(pieces[Number(index)], home, preferences, false));
            }
          }
        }
        hooks.afterBuild?.(roots, home, page, pieces);
      } else if (update) {
        hooks.beforeUpdate?.(stage);
        roots.forEach((root) => root.update());
      }
      await settle(page);
      results.push({ id: `${id}.${stage}`, text: roots.map((root) => `  root\n${dumpScene(page, root, { pieces: true }).split('\n').map((line) => `  ${line}`).join('\n')}`).join('\n') });
    } catch (e) {
      results.push({ id: `${id}.${stage}`, text: `  !${e.constructor.name}: ${e.message}` });
    }
  }
  return results;
}

// node tests/unit/support/piece-cases.mjs models <dir>: writes the archives the Java program loads (the corpus's and piece-models.mjs's) into <dir>/archives
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, dir] = process.argv.slice(2);
  if (command === 'models' && dir !== undefined) {
    fs.mkdirSync(path.join(dir, 'archives'), { recursive: true });
    for (const name of ['corpus/obj-groups', 'corpus/obj-empty', ...Object.keys(PIECE_MODELS)]) {
      fs.writeFileSync(path.join(dir, 'archives', `${name.replace('/', '-').replace(/\.zip$/, '')}.zip`), pieceModelArchive(name));
    }
  } else {
    console.error('usage: piece-cases.mjs models <dir>');
    process.exit(1);
  }
}
