// HomeComparison (sh3djs/src/HomeComparison.ts, written for this fork, no Java original): what a library design changed between the version a copy started from (base) and a newer one, and
// the copy with the changes a person ticked. The rules are the design's (the pull by hand: every object with an id in Home.xml, added, changed or deleted, and the environment and the compass
// as one entry each; an object ticks what it needs; one the copy changed too is told and not ticked at first, and is taken whole; a join to a wall the result lacks is dropped).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../support/core.mjs';

const page = loadCore({ stubs: ['blob'] });
page.Locales.setDefault('en');
const { HomeComparison } = page;

const FURNITURE = (id, attributes = '', name = id) => `<pieceOfFurniture id='${id}' name='${name}' ${attributes}/>`;
const GROUP = (id, children, attributes = '') => `<furnitureGroup id='${id}' name='${id}' ${attributes}>${children}</furnitureGroup>`;
const WALL = (id, attributes = '', length = 300) => `<wall id='${id}' xStart='0' yStart='0' xEnd='${length}' yEnd='0' ${attributes}/>`;
const LEVEL = (id, elevation = 0, name = id) => `<level id='${id}' name='${name}' elevation='${elevation}'/>`;
const HEAD = "<environment groundColor='00A8A8A8'/><compass x='1' y='2'/><camera attribute='observerCamera' x='1'/><camera attribute='topCamera' x='1'/>";
const home = (body = '', { attributes = '', head = HEAD } = {}) => `<?xml version='1.0'?>\n<home version='7400' name='H' ${attributes}>${head}${body}</home>`;

/** The three homes compared: `rows` is each change in short ("changed furniture/a", with * when the copy changed it too), `take` the merged document of the ticked ids, its white space out. */
function compare(base, newer, mine) {
  const comparison = new HomeComparison(base, newer, mine);
  const changes = [...comparison.changes];
  return {
    comparison, changes,
    rows: changes.map((c) => `${c.change} ${c.id}${c.alsoMine ? '*' : ''}`),
    first: [...comparison.initialTicks()],
    take: (...ids) => comparison.merge(ids).replace(/>\s+</g, '><').replace(/ +\/>/g, '/>')
  };
}
const has = (xml, id) => xml.includes(` id='${id}'`);
const element = (xml, id) => new RegExp(`<[a-zA-Z]+ id='${id}'[^>]*>`).exec(xml)?.[0] ?? null;

test('lists what the library added, changed and deleted, by kind in the order of the file, and nothing it left alone', () => {
  const { rows, first, changes } = compare(
    home(LEVEL('L') + FURNITURE('a') + FURNITURE('b') + FURNITURE('same') + WALL('w') + "<room id='r' name='Hall'/>"),
    home(LEVEL('L', 0, 'Ground') + FURNITURE('a', "x='5'") + FURNITURE('c') + FURNITURE('same') + WALL('w') + "<label id='t'><text>Hello</text></label>" + "<camera attribute='storedCamera' id='k' name='View'/>"),
    home(LEVEL('L') + FURNITURE('a') + FURNITURE('b') + FURNITURE('same') + WALL('w') + "<room id='r' name='Hall'/>" + FURNITURE('mine')));
  assert.deepEqual(rows, ['changed level/L', 'changed furniture/a', 'added furniture/c', 'deleted furniture/b', 'deleted room/r', 'added label/t', 'added camera/k']);
  assert.deepEqual(first, rows.map((row) => row.split(' ')[1]));
  assert.deepEqual(changes.map((c) => c.name), ['Ground', 'a', 'c', 'b', 'Hall', 'Hello', 'View']);
});

test('a change the copy has already is not listed', () => {
  assert.deepEqual(compare(home(FURNITURE('a') + FURNITURE('b')), home(FURNITURE('a', "x='1'") + FURNITURE('n')), home(FURNITURE('a', "x='1'") + FURNITURE('n'))).rows, []);
});

test('taking replaces, adds beside its neighbour of the library, and deletes; what is not ticked and what is the copy\'s own stays', () => {
  const { take } = compare(
    home(FURNITURE('a') + FURNITURE('b') + FURNITURE('z')),
    home(FURNITURE('a', "x='5'") + FURNITURE('c') + FURNITURE('z')),
    home(FURNITURE('a') + FURNITURE('b') + FURNITURE('z') + FURNITURE('mine')));
  const all = take('furniture/a', 'furniture/c', 'furniture/b');
  assert.equal(all, "<?xml version='1.0'?><home version='7400' name='H'>" + HEAD + [FURNITURE('a', "x='5'"), FURNITURE('c'), FURNITURE('z'), FURNITURE('mine')].join('').replace(/ +\/>/g, '/>') + '</home>');
  const one = take('furniture/c');
  assert.equal(element(one, 'a'), "<pieceOfFurniture id='a' name='a'/>");
  assert.ok(has(one, 'b') && has(one, 'c'));
  assert.equal(take(), home(FURNITURE('a') + FURNITURE('b') + FURNITURE('z') + FURNITURE('mine')).replace(/>\s+</g, '><').replace(/ +(\/?>)/g, '$1'));
});

test('an object added first in the library comes first; one of a kind the copy has none of goes where the file keeps that kind', () => {
  const { take } = compare(home(FURNITURE('b') + "<label id='t'/>"), home(FURNITURE('a') + FURNITURE('b') + WALL('w') + "<label id='t'/>"), home(FURNITURE('b') + "<label id='t'/>"));
  assert.match(take('furniture/a', 'wall/w'), /id='a'.*id='b'.*id='w'.*id='t'/);
});

test('an object the copy changed or deleted too is told and not ticked at first; ticked, it is the library\'s whole', () => {
  const { rows, first, take } = compare(
    home(FURNITURE('a') + FURNITURE('b') + FURNITURE('c')),
    home(FURNITURE('a', "x='5'") + FURNITURE('b', "x='5'")),
    home(FURNITURE('a', "y='7'") + FURNITURE('c', "y='7'")));
  assert.deepEqual(rows, ['changed furniture/a*', 'changed furniture/b*', 'deleted furniture/c*']);
  assert.deepEqual(first, []);
  assert.equal(element(take('furniture/a'), 'a'), "<pieceOfFurniture id='a' name='a' x='5'/>");
  assert.ok(has(take('furniture/b'), 'b'), 'one the copy deleted comes back');
  assert.ok(!has(take('furniture/c'), 'c'));
});

test('ticking an object ticks its level and the walls it joins when they changed too, and says for whom; unticking one unticks what needs it', () => {
  const { comparison } = compare(
    home(WALL('w1') + WALL('w2', "wallAtStart='w3'") + WALL('w3', "wallAtEnd='w2'")),
    home(LEVEL('L') + FURNITURE('a', "level='L'") + WALL('w1', "level='L' wallAtEnd='w2'") + WALL('w2', "level='L' wallAtStart='w1'") + WALL('w3')),
    home(WALL('w1') + WALL('w2', "wallAtStart='w3'") + WALL('w3', "wallAtEnd='w2'")));
  assert.deepEqual([...comparison.tick([], 'furniture/a')], ['level/L', 'furniture/a']);
  assert.deepEqual([...comparison.tick([], 'wall/w1')], ['level/L', 'wall/w1', 'wall/w2']);
  assert.equal(comparison.neededBy(['level/L', 'furniture/a'], 'level/L').id, 'furniture/a');
  assert.equal(comparison.neededBy(['level/L', 'furniture/a'], 'furniture/a'), null);
  assert.deepEqual([...comparison.untick(['level/L', 'furniture/a', 'wall/w1', 'wall/w2', 'wall/w3'], 'wall/w2')], ['level/L', 'furniture/a', 'wall/w3']);
  assert.deepEqual([...comparison.untick(['level/L', 'furniture/a', 'wall/w3'], 'level/L')], ['wall/w3']);
});

test('at first nothing is ticked that needs an object the copy changed too', () => {
  const { rows, first } = compare(home(WALL('w1') + WALL('w2')), home(WALL('w1', "wallAtEnd='w2'") + WALL('w2', "wallAtStart='w1'") + WALL('w3')), home(WALL('w1', "height='9'") + WALL('w2')));
  assert.deepEqual(rows, ['changed wall/w1*', 'changed wall/w2', 'added wall/w3']);
  assert.deepEqual(first, ['wall/w3']);
});

test('a join to a wall the result lacks, or that does not join it back, is dropped', () => {
  const { take } = compare(
    home(WALL('w1', "wallAtEnd='w2'") + WALL('w2', "wallAtStart='w1'")),
    home(WALL('w1')),
    home(WALL('w1', "wallAtEnd='w2'") + WALL('w2', "wallAtStart='w1'")));
  assert.equal(element(take('wall/w2'), 'w1'), "<wall id='w1' xStart='0' yStart='0' xEnd='300' yEnd='0'/>");
  assert.equal(element(take('wall/w1'), 'w2'), "<wall id='w2' xStart='0' yStart='0' xEnd='300' yEnd='0'/>");
  assert.match(element(take(), 'w1'), /wallAtEnd='w2'/);
});

test('a group is one object, its pieces inside; a piece grouped or ungrouped by the library is never in the result twice, nor lost', () => {
  const apart = home(FURNITURE('p') + FURNITURE('q'));
  const grouped = home(GROUP('g', FURNITURE('p') + FURNITURE('q')));
  const into = compare(apart, grouped, apart);
  assert.deepEqual(into.rows, ['added furniture/g']);
  assert.equal(into.take('furniture/g').match(/id='p'/g).length, 1);
  const out = compare(grouped, apart, grouped);
  assert.deepEqual(out.rows, ['changed furniture/p', 'changed furniture/q', 'deleted furniture/g']);
  assert.deepEqual([...out.comparison.tick([], 'furniture/g')], ['furniture/p', 'furniture/q', 'furniture/g']);
  assert.deepEqual([...out.comparison.tick([], 'furniture/p')], ['furniture/p', 'furniture/q', 'furniture/g']);
  const apartAgain = out.take('furniture/p', 'furniture/q', 'furniture/g');
  assert.ok(!has(apartAgain, 'g'));
  assert.equal(apartAgain.match(/id='[pq]'/g).length, 2);
});

test('a piece the copy put in a group of its own leaves it when the library\'s is taken or deleted; a group left empty goes', () => {
  const mine = home(GROUP('own', FURNITURE('p') + FURNITURE('q')));
  const { rows, take } = compare(home(FURNITURE('p') + FURNITURE('q')), home(FURNITURE('p', "x='5'")), mine);
  assert.deepEqual(rows, ['changed furniture/p*', 'deleted furniture/q*']);
  assert.match(take('furniture/p'), /<furnitureGroup id='own' name='own'><pieceOfFurniture id='q' name='q'\/><\/furnitureGroup>/);
  assert.equal(take('furniture/p').match(/id='p'/g).length, 1);
  assert.ok(!has(take('furniture/p', 'furniture/q'), 'own'));
});

test('a deleted level goes with everything on it: what the library changed is ticked along, and what only the copy has there is told', () => {
  const two = LEVEL('L') + LEVEL('U', 250);
  const { changes, rows, first, comparison, take } = compare(
    home(two + FURNITURE('up', "level='U'") + FURNITURE('moved', "level='U'")),
    home(LEVEL('L') + FURNITURE('moved', "level='L'")),
    home(two + FURNITURE('up', "level='U'") + FURNITURE('moved', "level='U'") + FURNITURE('own', "level='U'"), { attributes: "selectedLevel='U'" }));
  assert.deepEqual(rows, ['deleted level/U*', 'changed furniture/moved', 'deleted furniture/up']);
  assert.equal(changes[0].losing, 1);
  assert.equal(changes[1].losing, 0);
  assert.equal(changes[2].level, 'U');
  assert.deepEqual(first, ['furniture/moved', 'furniture/up']);
  assert.deepEqual([...comparison.tick([], 'level/U')], ['level/U', 'furniture/moved', 'furniture/up']);
  const xml = take('level/U', 'furniture/moved', 'furniture/up');
  assert.ok(!has(xml, 'U') && !has(xml, 'own') && !has(xml, 'up') && has(xml, 'moved'));
  assert.match(xml, /<home [^>]*selectedLevel='L'/);
});

test('an object taken onto a level the copy deleted brings the level back, and says so', () => {
  const { changes, take } = compare(
    home(LEVEL('L') + LEVEL('U', 250, 'Attic') + FURNITURE('a', "level='U'")), home(LEVEL('L') + LEVEL('U', 250, 'Attic') + FURNITURE('a', "level='U' x='5'")), home(LEVEL('L') + FURNITURE('own', "level='L'")));
  assert.equal(changes[0].bringsLevel, 'Attic');
  assert.match(take('furniture/a'), /id='L'.*id='U'.*id='a'/);
  assert.ok(!has(take(), 'U'));
});

test('the first levels of a design: what had none is put on the level the library gives it, else on the one nearest the ground', () => {
  const { take } = compare(home(FURNITURE('a')), home(LEVEL('B', -250) + LEVEL('L') + FURNITURE('a', "level='L'")), home(FURNITURE('a') + GROUP('own', FURNITURE('in'))));
  const xml = take('level/L', 'level/B');
  assert.match(element(xml, 'a'), /level='L'/);
  assert.match(element(xml, 'own'), /level='L'/);
  assert.match(element(xml, 'in'), /level='L'/);
  assert.match(xml, /<home [^>]*selectedLevel='L'/);
});

test('the environment and the compass are one change each; the cameras in use, the print and the rest of the home are the copy\'s', () => {
  const head = (ground, x, camera) => `<environment groundColor='${ground}'><camera id='v' x='1'/></environment><print paperWidth='1'><printedLevel level='L'/></print><compass x='${x}' y='2'/><camera attribute='observerCamera' x='${camera}'/>`;
  const { rows, changes, take } = compare(home(LEVEL('L'), { head: head('1', 1, 1) }), home(LEVEL('L'), { head: head('2', 9, 5) }), home(LEVEL('L'), { head: head('1', 3, 7) }));
  assert.deepEqual(rows, ['changed environment', 'changed compass*']);
  assert.equal(changes[0].kind, 'environment');
  assert.equal(changes[0].name, null);
  const xml = take('environment');
  assert.match(xml, /<environment groundColor='2'><camera id='v' x='1'\/><\/environment><print paperWidth='1'><printedLevel level='L'\/><\/print><compass x='3' y='2'\/><camera attribute='observerCamera' x='7'\/>/);
  assert.match(take('compass'), /groundColor='1'.*<compass x='9'/);
});

test('a page that started from no file (a design another person saved first) compares with nothing: all of theirs is added', () => {
  const { rows } = compare(null, home(FURNITURE('a') + FURNITURE('b')), home(FURNITURE('mine') + FURNITURE('b', "x='1'"), { head: "<environment groundColor='1'/>" }));
  assert.deepEqual(rows, ['changed environment*', 'changed compass', 'added furniture/a', 'added furniture/b*']);
});

test('a home with no compass or environment of its own gets the library\'s; an id that names no change is refused', () => {
  const { take, comparison } = compare(null, home(), home('', { head: '' }));
  assert.match(take('environment', 'compass'), /<home [^>]*><environment groundColor='00A8A8A8'\/><compass x='1' y='2'\/><\/home>/);
  assert.throws(() => comparison.tick([], 'wall/none'), /no change wall\/none/);
});

test('a group of the copy keeps its own properties when one of its pieces leaves it', () => {
  const own = GROUP('own', "<property name='k' value='v'/>" + FURNITURE('p') + GROUP('inner', FURNITURE('q')));
  const { take } = compare(home(FURNITURE('p') + FURNITURE('q')), home(FURNITURE('p', "x='5'") + FURNITURE('q')), home(own));
  assert.match(take('furniture/p'), /<furnitureGroup id='own' name='own'><property name='k' value='v'\/><furnitureGroup id='inner'/);
});

test('the length of a wall and of a dimension line is told, for they have no name', () => {
  const { changes } = compare(home(), home(WALL('w', '', 400) + "<dimensionLine id='d' xStart='0' yStart='0' xEnd='30' yEnd='40' offset='1'/><polyline id='l'/><room id='r'/>"), home());
  assert.deepEqual(changes.map((c) => [c.kind, c.name, c.length]), [['wall', null, 400], ['room', null, null], ['polyline', null, null], ['dimensionLine', null, 50]]);
});

test('text and attributes come through as they are, markup included', () => {
  const label = "<label id='t' x='1'><textStyle fontSize='18'/><text>a &lt;b&gt; &amp; &apos;c&apos; ñ</text></label>";
  const { changes, comparison } = compare(home(), home(label), home());
  assert.equal(changes[0].name, "a <b> & 'c' ñ");
  const again = new HomeComparison(home(), comparison.merge(['label/t']), home());
  assert.equal(again.changes[0].name, "a <b> & 'c' ñ");
});

test('homes the editor wrote: a real home, its walls, room and levels, merged and read again', () => {
  const { Home, Wall, Room, Level } = page;
  const write = (h) => {
    const writer = new page.StringWriter();
    new page.HomeXMLExporter().writeElement(new page.XMLWriter(writer), h);
    return writer.toString();
  };
  const read = (xml) => {
    const handler = new page.HomeXMLHandler();
    page.XmlReader.parse(xml, handler);
    return handler.getHome();
  };
  const base = new Home(250);
  const level = new Level('Ground', 0, 12, 250);
  base.addLevel(level);
  base.setSelectedLevel(level);
  const w1 = new Wall(0, 0, 400, 0, 7.5, 250);
  base.addWall(w1);
  const start = write(base);
  const library = read(start);
  const upper = new Level('Upper', 262, 12, 250);
  library.addLevel(upper);
  const w2 = new Wall(400, 0, 400, 300, 7.5, 250);
  library.addWall(w2);
  const first = [...library.getWalls()].find((w) => w.getId() === w1.getId());
  first.setWallAtEnd(w2);
  w2.setWallAtStart(first);
  const room = new Room([[0, 0], [400, 0], [400, 300]].reduce((points, point) => { points.push(pageArray(page, point)); return points; }, pageArray(page, [])));
  room.setName('Hall');
  library.addRoom(room);
  const mine = read(start);
  const comparison = new HomeComparison(start, write(library), write(mine));
  assert.equal(comparison.changes.length, 4);
  const merged = read(comparison.merge([...comparison.initialTicks()]));
  assert.equal(write(merged), write(library));
  assert.deepEqual([...new HomeComparison(start, write(library), write(merged)).changes], []);
});

test('a file with something missing is compared all the same: a level it lacks, a coordinate, a text; an object without an id stays', () => {
  const plain = "<label x='1' y='2'/>";
  const { rows, changes, take } = compare(
    home(plain),
    home(FURNITURE('a', "level='gone'") + "<wall id='w' xStart='0' yStart='0' yEnd='400'/>" + "<label id='t' x='3' y='4'/>" + plain),
    home(plain));
  assert.deepEqual(rows, ['added furniture/a', 'added wall/w', 'added label/t']);
  assert.deepEqual(changes.map((c) => [c.name, c.length, c.level, c.bringsLevel]), [['a', null, null, null], [null, 400, null, null], [null, null, null, null]]);
  const all = take('furniture/a', 'wall/w', 'label/t');
  assert.ok(has(all, 'a') && has(all, 'w') && has(all, 't') && all.includes(plain));
});
