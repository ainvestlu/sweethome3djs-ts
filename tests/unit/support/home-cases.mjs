// The cases of the wall and room builders (Wall3D and Room3D: page-code wave, plan 5, Task 7) built by the page, mirrored by the Java program of
// tests/unit/fixtures/page/scene3d/java-output.txt (its `runHome` and `applyHome` methods).
//
// A case line of scene-cases.txt is `id walls|rooms token...`: the tokens are `key=value` and `--` separates the stages. Stage 0 makes a home (levels, walls,
// rooms, doors and windows, staircases) and builds the 3D objects `build=wall:<i>,room:<i>[:noceiling],...` names; each later stage applies its tokens to the
// model and updates every built object, as the 3D view's listeners do (the page's `update()` does not wait for the textures: they are let to load after it).
// Every stage prints the scenes of all the built objects, one after the other, each under a `root` line. A stage with `noupdate=1` applies its tokens only.
//
//   lv=<elevation>:<floor thickness>:<height>:<visible>:<viewable>  lset=<i>:elevation|height|thickness|visible|viewable:<value>  edit3d=1  wallsalpha=<f>  subpart=<f>  select=wall:<i>|room:<i>|none
//   wall=<xs>,<ys>,<xe>,<ye>,<thickness>,<height>@<level>   wdel=<i>   wje|wjs=<i>:<j>:start|end (wall i's end or start is joined to wall j, whose start or end is joined back)
//   wset=<i>:<name>:<value>  names xs ys xe ye thick h he arc level ltex rtex lcolor rcolor topcolor lshin rshin lbb rbb  (none or a number; textures
//                            <xOffset>:<yOffset>:<angle>:<scale>:<width>:<height>[:<fitting area>[:<left to right>]], baseboards <thickness>/<height>/<colour|none>/<texture|none>)
//   room=<x,y;x,y;...>@<level>@<floor visible>@<ceiling visible>  rdel=<i>
//   rset=<i>:<name>:<value>  names pts level floorcolor ceilcolor floortex ceiltex floorvis ceilvis flat floorshin ceilshin
//   dw=<x>,<y>,<width>,<depth>,<height>,<elevation>,<angle>[,<wall thickness>,<wall distance>,<cut out both sides>]@<level>   a door or window (default cut out); dwg= and stairg= are the same piece in a furniture group
//   stair=<x>,<y>,<width>,<depth>,<height>,<elevation>,<angle>@<level>   a piece with a staircase cut out shape
//   pdel=<i>  pset=<i>:<name>:<value>  names x y angle elevation width depth height visible level
import { dumpScene } from './scene-dump.mjs';
import { javaDefaultPreferences } from './test-preferences.mjs';
import { pageArray } from './core.mjs';
import { pngOf, settle, stagesOf, TEXTURE_URL } from './builder-cases.mjs';

export const HOME_KINDS = ['walls', 'rooms'];

const points = (text) => text.split(';').map((pair) => pair.split(',').map(Number));
const colorOf = (text) => (text === 'none' ? null : Number(text));
const flag = (text) => text === '1' || text === 'true';
const floatOrNull = (text) => (text === 'none' ? null : Number(text));

/**
 * Runs a case on a page loaded by loadScenePage with the builders' sources; returns `[{ id, text }]`, one per stage (the text is the dump of the built
 * objects, or an error line). `hooks.afterBuild(roots, home, page)` runs after stage 0 has built the objects (a test's way to reach them).
 */
export async function runHomeCase(page, { id, args }, hooks = {}) {
  const stages = stagesOf(args);
  const home = new page.Home();
  const levels = [];
  const walls = [];
  const rooms = [];
  const pieces = [];
  const roots = [];
  const preferences = javaDefaultPreferences(page);
  page.imageFiles.set(TEXTURE_URL, { width: 16, height: 8 });
  page.xhr.files.set(TEXTURE_URL, await pngOf(16, 8));
  const image = new page.URLContent(TEXTURE_URL);
  const level = (text) => (text === 'none' ? null : levels[Number(text)]);
  const textureOf = (text) => {
    if (text === 'none') {
      return null;
    }
    const [xOffset, yOffset, angle, scale, width, height, fitting, leftToRight] = text.split(':');
    return new page.HomeTexture(new page.CatalogTexture('t', image, Number(width), Number(height)), Number(xOffset), Number(yOffset), Number(angle), Number(scale),
      fitting === '1', leftToRight === undefined || leftToRight === '1');
  };
  const baseboardOf = (text) => {
    if (text === 'none') {
      return null;
    }
    const [thickness, height, color, texture] = text.split('/');
    return page.Baseboard.getInstance(Number(thickness), Number(height), colorOf(color), textureOf(texture));
  };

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
        switch (name) {
          case 'elevation': made.setElevation(Number(x)); return;
          case 'height': made.setHeight(Number(x)); return;
          case 'thickness': made.setFloorThickness(Number(x)); return;
          case 'visible': made.setVisible(flag(x)); return;
          case 'viewable': made.setViewable(flag(x)); return;
          default:
        }
        break;
      }
      case 'wallsalpha': home.getEnvironment().setWallsAlpha(Number(value)); return;
      case 'subpart': home.getEnvironment().setSubpartSizeUnderLight(Number(value)); return;
      case 'build': case 'noupdate': return;
      case 'select': {
        const [kind, index] = value.split(':');
        home.setSelectedItems(kind === 'none' ? [] : [(kind === 'wall' ? walls : rooms)[Number(index)]]);
        return;
      }
      case 'wall': {
        const [xs, ys, xe, ye, thickness, height] = at[0].split(',').map(Number);
        const wall = new page.Wall(xs, ys, xe, ye, thickness, height);
        home.addWall(wall);
        wall.setLevel(level(at[1] ?? 'none'));
        walls.push(wall);
        return;
      }
      case 'wdel': home.deleteWall(walls[Number(value)]); return;
      case 'wje': case 'wjs': {
        const [i, j, side] = value.split(':');
        const a = walls[Number(i)];
        const b = walls[Number(j)];
        if (key === 'wje') {
          a.setWallAtEnd(b);
        } else {
          a.setWallAtStart(b);
        }
        if (side === 'start') {
          b.setWallAtStart(a);
        } else {
          b.setWallAtEnd(a);
        }
        return;
      }
      case 'wset': {
        const [i, name, ...rest] = value.split(':');
        const x = rest.join(':');
        const wall = walls[Number(i)];
        switch (name) {
          case 'xs': wall.setXStart(Number(x)); return;
          case 'ys': wall.setYStart(Number(x)); return;
          case 'xe': wall.setXEnd(Number(x)); return;
          case 'ye': wall.setYEnd(Number(x)); return;
          case 'thick': wall.setThickness(Number(x)); return;
          case 'h': wall.setHeight(floatOrNull(x)); return;
          case 'he': wall.setHeightAtEnd(floatOrNull(x)); return;
          case 'arc': wall.setArcExtent(floatOrNull(x)); return;
          case 'level': wall.setLevel(level(x)); return;
          case 'ltex': wall.setLeftSideTexture(textureOf(x)); return;
          case 'rtex': wall.setRightSideTexture(textureOf(x)); return;
          case 'lcolor': wall.setLeftSideColor(colorOf(x)); return;
          case 'rcolor': wall.setRightSideColor(colorOf(x)); return;
          case 'topcolor': wall.setTopColor(colorOf(x)); return;
          case 'lshin': wall.setLeftSideShininess(Number(x)); return;
          case 'rshin': wall.setRightSideShininess(Number(x)); return;
          case 'lbb': wall.setLeftSideBaseboard(baseboardOf(x)); return;
          case 'rbb': wall.setRightSideBaseboard(baseboardOf(x)); return;
          default:
        }
        break;
      }
      case 'room': {
        const room = new page.Room(pageArray(page, points(at[0])));
        home.addRoom(room);
        room.setLevel(level(at[1] ?? 'none'));
        room.setFloorVisible(at.length < 3 || flag(at[2]));
        room.setCeilingVisible(at.length < 4 || flag(at[3]));
        rooms.push(room);
        return;
      }
      case 'rdel': home.deleteRoom(rooms[Number(value)]); return;
      case 'rset': {
        const [i, name, ...rest] = value.split(':');
        const x = rest.join(':');
        const room = rooms[Number(i)];
        switch (name) {
          case 'pts': room.setPoints(pageArray(page, points(x))); return;
          case 'level': room.setLevel(level(x)); return;
          case 'floorcolor': room.setFloorColor(colorOf(x)); return;
          case 'ceilcolor': room.setCeilingColor(colorOf(x)); return;
          case 'floortex': room.setFloorTexture(textureOf(x)); return;
          case 'ceiltex': room.setCeilingTexture(textureOf(x)); return;
          case 'floorvis': room.setFloorVisible(flag(x)); return;
          case 'ceilvis': room.setCeilingVisible(flag(x)); return;
          case 'flat': room.setCeilingFlat(flag(x)); return;
          case 'floorshin': room.setFloorShininess(Number(x)); return;
          case 'ceilshin': room.setCeilingShininess(Number(x)); return;
          default:
        }
        break;
      }
      case 'dw': case 'stair': case 'dwg': case 'stairg': {
        const [x, y, width, depth, height, elevation, angle, wallThickness, wallDistance, both] = at[0].split(',').map(Number);
        let piece;
        if (key === 'dw' || key === 'dwg') {
          const catalog = new page.CatalogDoorOrWindow(null, 'Door', null, null, null, null, null, null, null, null, width, depth, height, 0, 1, true, page.PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE,
            wallThickness ?? 1, wallDistance ?? 0, both === 1, true, pageArray(page, []), null, false, null, null, true, true, true, null, null, null, null);
          piece = new page.HomeDoorOrWindow(catalog);
        } else {
          const catalog = new page.CatalogPieceOfFurniture(null, 'Stairs', null, null, null, null, null, null, null, null, width, depth, height, 0, 1, true, null, null,
            false, null, null, true, true, true, true, null, null, null, null);
          piece = new page.HomePieceOfFurniture(catalog);
          piece.setStaircaseCutOutShape('M0,0 L1,0 L1,1 L0,1 z');
        }
        piece.setX(x);
        piece.setY(y);
        piece.setElevation(elevation);
        piece.setAngle(angle);
        if (key.endsWith('g')) {
          const group = new page.HomeFurnitureGroup([piece], 'g');
          home.addPieceOfFurniture(group);
          group.setLevel(level(at[1] ?? 'none'));
        } else {
          home.addPieceOfFurniture(piece);
        }
        piece.setLevel(level(at[1] ?? 'none'));
        pieces.push(piece);
        return;
      }
      case 'pdel': home.deletePieceOfFurniture(pieces[Number(value)]); return;
      case 'pset': {
        const [i, name, ...rest] = value.split(':');
        const x = rest.join(':');
        const piece = pieces[Number(i)];
        switch (name) {
          case 'x': piece.setX(Number(x)); return;
          case 'y': piece.setY(Number(x)); return;
          case 'angle': piece.setAngle(Number(x)); return;
          case 'elevation': piece.setElevation(Number(x)); return;
          case 'width': piece.setWidth(Number(x)); return;
          case 'depth': piece.setDepth(Number(x)); return;
          case 'height': piece.setHeight(Number(x)); return;
          case 'visible': piece.setVisible(flag(x)); return;
          case 'level': piece.setLevel(level(x)); return;
          default:
        }
        break;
      }
      default:
    }
    throw new Error(`home-cases: unknown key ${key}`);
  }

  const results = [];
  for (let stage = 0; stage < stages.length; stage++) {
    try {
      let update = true;
      for (const [key, value] of stages[stage]) {
        update = update && key !== 'noupdate';
        apply(key, value);
      }
      // the 3D view removes the object of a deleted wall or room: it is not updated
      roots.splice(0, roots.length, ...roots.filter((root) => (root.getUserData() instanceof page.Wall ? home.getWalls() : home.getRooms()).includes(root.getUserData())));
      if (stage === 0) {
        for (const [key, value] of stages[0]) {
          if (key === 'build') {
            for (const one of value.split(',')) {
              const [kind, index, option] = one.split(':');
              roots.push(kind === 'room'
                ? new page.Room3D(rooms[Number(index)], home, preferences, option === 'noceiling', true)
                : new page.Wall3D(walls[Number(index)], home, preferences, true));
            }
          }
        }
        hooks.afterBuild?.(roots, home, page);
      } else if (update) {
        roots.forEach((root) => root.update());
      }
      await settle(page);
      results.push({ id: `${id}.${stage}`, text: roots.map((root) => `  root\n${dumpScene(page, root).split('\n').map((line) => `  ${line}`).join('\n')}`).join('\n') });
    } catch (e) {
      results.push({ id: `${id}.${stage}`, text: `  !${e.constructor.name}: ${e.message}` });
    }
  }
  return results;
}
