// The cases of the light 3D builders (Polyline3D, Label3D, DimensionLine3D, Ground3D: page-code wave, plan 5, Task 6) built by the page, one function
// mirrored by the Java program of tests/unit/fixtures/page/scene3d/java-output.txt (its `runStaged`, `apply` and `applyGround` methods).
//
// A case line of scene-cases.txt is `id kind token...`: the tokens are `key=value` and `--` separates the stages. The first stage makes the model
// objects (a home, one polyline, label or dimension line, or the rooms, walls and pieces a ground is cut by) and builds the 3D object; each later
// stage applies its tokens to the model and calls the 3D object's update, as the 3D view's listeners do, and every stage prints one scene,
// the case `<id>.<stage>`. A stage with `noupdate=1` applies its tokens and does not call update (the camera and the deletion of a dimension line are
// followed by listeners, not by update). The keys are the `case` labels of `apply` in the Java program.
import { dumpScene } from './scene-dump.mjs';
import { javaDefaultPreferences } from './test-preferences.mjs';

export const STAGED_KINDS = ['polyline', 'label', 'dimension', 'ground'];

export const TEXTURE_URL = 'http://scene.test/oracle-texture.png';

/** The bytes of a PNG of `width` x `height` pixels (every byte 90; RGBA, which the page takes for a transparent image (`ZIPTools.isTransparentImage` reads the colour type), or RGB when `opaque`), for the image the texture and the background image load. */
export async function pngOf(width, height, opaque = false) {
  const zlib = await import('node:zlib');
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(zlib.crc32(Buffer.concat([Buffer.from(type), data])));
    return Buffer.concat([length, Buffer.from(type), data, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = opaque ? 2 : 6;
  const stride = 1 + width * (opaque ? 3 : 4);
  const rows = Buffer.alloc(height * stride, 90);
  for (let y = 0; y < height; y++) {
    rows[y * stride] = 0;
  }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}

/** The stages of a case's tokens: a list of `[key, value]` lists. */
export function stagesOf(args) {
  const stages = [[]];
  for (const token of args) {
    if (token === '--') {
      stages.push([]);
    } else {
      const equal = token.indexOf('=');
      stages.at(-1).push([token.slice(0, equal), token.slice(equal + 1)]);
    }
  }
  return stages;
}

const points = (text) => text.split(';').map((pair) => pair.split(',').map(Number));
const colorOf = (text) => (text === 'none' ? null : Number(text));
const flag = (text) => text === '1' || text === 'true';

/** Lets the images load and answers the pending requests, until nothing is left to do. */
export async function settle(page) {
  for (let round = 0; round < 6; round++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.xhr.flush();
  }
}

/** Runs a staged case on the page returned by loadScenePage with the builders' sources; returns `[{ id, text }]`, one per stage (`text` is the dump of the scene, or an error line). */
export async function runStaged(page, { id, kind, args }) {
  const stages = stagesOf(args);
  const home = new page.Home();
  const levels = [];
  const preferences = javaDefaultPreferences(page);
  const png = await pngOf(16, 8);
  page.imageFiles.set(TEXTURE_URL, { width: 16, height: 8 });
  page.xhr.files.set(TEXTURE_URL, png);
  const image = new page.URLContent(TEXTURE_URL);
  const level = (text) => (text === 'none' ? null : levels[Number(text)]);
  let item = null;
  let root = null;
  let replacedCamera = null;
  const results = [];

  function applyCommon(key, value) {
    switch (key) {
      case 'lv': {
        const [elevation, thickness, height, visible, viewable] = value.split(':');
        const made = new page.Level(`L${levels.length}`, Number(elevation), Number(thickness), Number(height));
        home.addLevel(made);
        made.setVisible(flag(visible));
        made.setViewable(flag(viewable));
        levels.push(made);
        return true;
      }
      case 'edit3d':
        preferences.setEditingIn3DViewEnabled(flag(value));
        return true;
      case 'select':
        home.setSelectedItems(flag(value) ? [item] : []);
        return true;
      case 'cam': {
        const [x, y, z] = value.split(':').map(Number);
        const camera = home.getCamera();
        camera.setX(x);
        camera.setY(y);
        camera.setZ(z);
        return true;
      }
      case 'oldcam': {
        const [x, y, z] = value.split(':').map(Number);
        replacedCamera.setX(x);
        replacedCamera.setY(y);
        replacedCamera.setZ(z);
        return true;
      }
      case 'newcam': {
        const [x, y, z] = value.split(':').map(Number);
        replacedCamera = home.getCamera();
        home.setCamera(new page.Camera(x, y, z, 0, 0, 1));
        return true;
      }
      case 'noupdate':
        return true;
      default:
        return false;
    }
  }

  const textStyle = (text) => {
    if (text === 'none') {
      return null;
    }
    const [size, bold, italic, font, alignment] = text.split(':');
    return new page.TextStyle(font === 'null' ? null : font, Number(size), flag(bold), flag(italic), page.TextStyle.Alignment[alignment]);
  };

  function applyItem(key, value) {
    if (applyCommon(key, value)) {
      return;
    }
    if (kind === 'polyline') {
      switch (key) {
        case 'pts': item.setPoints(points(value)); return;
        case 'thickness': item.setThickness(Number(value)); return;
        case 'cap': item.setCapStyle(page.Polyline.CapStyle[value]); return;
        case 'join': item.setJoinStyle(page.Polyline.JoinStyle[value]); return;
        case 'dash': item.setDashStyle(page.Polyline.DashStyle[value]); return;
        case 'dashOffset': item.setDashOffset(Number(value)); return;
        case 'start': item.setStartArrowStyle(page.Polyline.ArrowStyle[value]); return;
        case 'end': item.setEndArrowStyle(page.Polyline.ArrowStyle[value]); return;
        case 'closed': item.setClosedPath(flag(value)); return;
        case 'color': item.setColor(Number(value)); return;
        case 'elevation': item.setElevation(Number(value)); return;
        case 'visible3d': item.setVisibleIn3D(flag(value)); return;
        case 'level': item.setLevel(level(value)); return;
        default:
      }
    } else if (kind === 'label') {
      switch (key) {
        case 'text': item.setText(value.replaceAll('\\n', '\n')); return;
        case 'x': item.setX(Number(value)); return;
        case 'y': item.setY(Number(value)); return;
        case 'elevation': item.setElevation(Number(value)); return;
        case 'style': item.setStyle(textStyle(value)); return;
        case 'color': item.setColor(colorOf(value)); return;
        case 'outline': item.setOutlineColor(colorOf(value)); return;
        case 'angle': item.setAngle(Number(value)); return;
        case 'pitch': item.setPitch(value === 'none' ? null : Number(value)); return;
        case 'level': item.setLevel(level(value)); return;
        default:
      }
    } else if (kind === 'dimension') {
      switch (key) {
        case 'xs': item.setXStart(Number(value)); return;
        case 'ys': item.setYStart(Number(value)); return;
        case 'es': item.setElevationStart(Number(value)); return;
        case 'xe': item.setXEnd(Number(value)); return;
        case 'ye': item.setYEnd(Number(value)); return;
        case 'ee': item.setElevationEnd(Number(value)); return;
        case 'offset': item.setOffset(Number(value)); return;
        case 'pitch': item.setPitch(Number(value)); return;
        case 'style': item.setLengthStyle(textStyle(value)); return;
        case 'color': item.setColor(colorOf(value)); return;
        case 'endmark': item.setEndMarkSize(Number(value)); return;
        case 'level': item.setLevel(level(value)); return;
        case 'visible3d': item.setVisibleIn3D(flag(value)); return;
        case 'delete': home.deleteDimensionLine(item); return;
        default:
      }
    }
    throw new Error(`builder-cases: unknown key ${key} for ${kind}`);
  }

  const catalogPiece = (width, depth, height) => new page.CatalogPieceOfFurniture('p', new page.URLContent('test://icon.png'), new page.URLContent('test://model.obj'),
    width, depth, height, 0, true, null, null, null, 0, null, null, 0, 0, 1, false);
  const pieceOf = (fields) => {
    const [x, y, width, depth, height, elevation] = fields.split(',').map(Number);
    const piece = new page.HomePieceOfFurniture(catalogPiece(width, depth, height));
    piece.setX(x);
    piece.setY(y);
    piece.setElevation(elevation);
    return piece;
  };

  function applyGround(key, value) {
    if (applyCommon(key, value)) {
      return;
    }
    const at = value.split('@');
    switch (key) {
      case 'gcolor': home.getEnvironment().setGroundColor(Number(value)); return;
      case 'gtex': {
        if (value === 'none') {
          home.getEnvironment().setGroundTexture(null);
          return;
        }
        const [xOffset, yOffset, angle, scale, width, height] = value.split(':').map(Number);
        home.getEnvironment().setGroundTexture(new page.HomeTexture(new page.CatalogTexture('t', image, width, height), xOffset, yOffset, angle, scale, false, true));
        return;
      }
      case 'bgvis': home.getEnvironment().setBackgroundImageVisibleOnGround3D(flag(value)); return;
      case 'bg': {
        const [scale, xOrigin, yOrigin, visible] = at[0].split(':');
        const background = new page.BackgroundImage(image, Number(scale) * 100, 0, 0, 100, 0, Number(xOrigin), Number(yOrigin), flag(visible));
        if (at[1] === 'home') {
          home.setBackgroundImage(background);
        } else {
          levels[Number(at[1])].setBackgroundImage(background);
        }
        return;
      }
      case 'room': {
        const room = new page.Room(points(at[0]));
        home.addRoom(room);
        room.setLevel(level(at[1] ?? 'none'));
        room.setFloorVisible(at.length < 3 || flag(at[2]));
        return;
      }
      case 'rooms':
        home.getRooms().slice().forEach((room) => home.deleteRoom(room));
        return;
      case 'wall': {
        const [xStart, yStart, xEnd, yEnd, thickness, height] = at[0].split(',').map(Number);
        const wall = new page.Wall(xStart, yStart, xEnd, yEnd, thickness, height);
        home.addWall(wall);
        wall.setLevel(level(at[1] ?? 'none'));
        return;
      }
      case 'piece': {
        const piece = pieceOf(at[0]);
        home.addPieceOfFurniture(piece);
        piece.setLevel(level(at[1]));
        return;
      }
      case 'group': {
        const pieces = at[0].split('+').map(pieceOf);
        const group = new page.HomeFurnitureGroup(pieces, 'g');
        home.addPieceOfFurniture(group);
        group.setLevel(level(at[1]));
        pieces.forEach((piece) => piece.setLevel(level(at[1])));
        return;
      }
      case 'hide':
        home.getFurniture().forEach((piece) => piece.setVisible(false));
        return;
      case 'level': levels[Number(at[0])].setViewable(false); return;
      case 'origin': return;
      default:
        throw new Error(`builder-cases: unknown key ${key} for ground`);
    }
  }

  for (let stage = 0; stage < stages.length; stage++) {
    try {
      if (stage === 0) {
        item = { polyline: () => new page.Polyline([[0, 0], [100, 0]]), label: () => new page.Label('T', 0, 0), dimension: () => new page.DimensionLine(0, 0, 100, 0, 20) }[kind]?.() ?? null;
      }
      let update = true;
      for (const [key, value] of stages[stage]) {
        update = update && key !== 'noupdate';
        if (kind === 'ground') {
          applyGround(key, value);
        } else {
          applyItem(key, value);
        }
      }
      if (stage === 0) {
        if (kind === 'polyline') {
          home.addPolyline(item);
          root = new page.Polyline3D(item, home, preferences, true);
        } else if (kind === 'label') {
          home.addLabel(item);
          root = new page.Label3D(item, home, preferences, true);
        } else if (kind === 'dimension') {
          home.addDimensionLine(item);
          root = new page.DimensionLine3D(item, home, preferences, true);
        } else {
          const [x, y, width, depth] = stages[0].find(([key]) => key === 'origin')[1].split(',').map(Number);
          root = new page.Ground3D(home, x, y, width, depth, false);
        }
      } else if (update) {
        root.update(false);
      }
      await settle(page);
      results.push({ id: `${id}.${stage}`, text: dumpScene(page, root, { labels: true }) });
    } catch (e) {
      results.push({ id: `${id}.${stage}`, text: `  !${e.constructor.name}: ${e.message}` });
    }
  }
  return results;
}
