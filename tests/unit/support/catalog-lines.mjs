// The lines tests/unit/page/DefaultCatalogs.test.mjs compares with the fixture Java printed (tests/unit/fixtures/page/default-catalogs/java-output.txt,
// whose `#` lines are the program): one line per piece of furniture or texture of a catalogue of the page, in the format of that program.
//
//   catalogLines(page, furnitureCatalog, texturesCatalog)   the lines, sorted by id, as the program prints them for the first locale of a run
//   differences(lines, reference)                            the lines of a later locale: only the fields that differ from the first locale's
import { plain } from './core.mjs';

/** The text of a string value as the program prints it: a tab, a line feed, a carriage return and a backslash escaped. */
function text(value) {
  return value === null ? 'null' : value.replaceAll('\\', '\\\\').replaceAll('\t', '\\t').replaceAll('\n', '\\n').replaceAll('\r', '\\r');
}

/** The last segment of a content's URL, `null` for no content. */
function file(content) {
  if (content === null) {
    return 'null';
  }
  const url = content.getURL();
  return url.slice(url.lastIndexOf('/') + 1);
}

/** The program's `field(name, value)`: a tab, the name, `=`, the value. */
function field(name, value) {
  return `\t${name}=${value}`;
}

/** A nullable number or text as Java's String.valueOf writes the Long, Integer or BigDecimal. */
function valueOf(value) {
  return value === null || value === undefined ? 'null' : String(value);
}

function floats(page, values) {
  return values === null ? 'null' : `[${plain(values).map((value) => page.Floats.toString(value)).join(',')}]`;
}

function furnitureLine(page, category, piece) {
  const f = (value) => page.Floats.toString(value);
  const kind = piece instanceof page.CatalogDoorOrWindow ? 'door' : piece instanceof page.CatalogLight ? 'light'
    : piece instanceof page.CatalogShelfUnit ? 'shelf' : 'piece';
  const tags = piece.getTags();
  let line = kind + field('id', text(piece.getId())) + field('category', text(category.getName())) + field('name', text(piece.getName()));
  line += field('description', text(piece.getDescription())) + field('information', text(piece.getInformation()));
  line += field('license', text(piece.getLicense()));
  line += field('tags', tags === null ? 'null' : `${plain(tags).join('|')}#${tags.length}`);
  line += field('creationDate', valueOf(piece.getCreationDate())) + field('grade', piece.getGrade() === null ? 'null' : f(piece.getGrade()));
  line += field('icon', file(piece.getIcon())) + field('planIcon', file(piece.getPlanIcon())) + field('model', file(piece.getModel()));
  line += field('width', f(piece.getWidth())) + field('depth', f(piece.getDepth())) + field('height', f(piece.getHeight()));
  line += field('elevation', f(piece.getElevation())) + field('dropOnTopElevation', f(piece.getDropOnTopElevation()));
  line += field('movable', piece.isMovable()) + field('doorOrWindow', piece.isDoorOrWindow());
  line += field('staircaseCutOutShape', text(piece.getStaircaseCutOutShape()));
  line += field('modelRotation', plain(piece.getModelRotation()).map((row) => floats(page, row)).join(';'));
  line += field('modelFlags', piece.getModelFlags()) + field('modelSize', valueOf(piece.getModelSize()));
  line += field('creator', text(piece.getCreator()));
  line += field('resizable', piece.isResizable()) + field('deformable', piece.isDeformable());
  line += field('texturable', piece.isTexturable()) + field('horizontallyRotatable', piece.isHorizontallyRotatable());
  line += field('price', valueOf(piece.getPrice())) + field('vat', valueOf(piece.getValueAddedTaxPercentage())) + field('currency', text(piece.getCurrency()));
  const names = plain(piece.getPropertyNames().toArray()).sort();
  line += field('properties', names.map((name) => name + (piece.isContentProperty(name) ? '@' + file(piece.getContentProperty(name)) : '=' + text(piece.getProperty(name)))).join(';'));
  if (piece instanceof page.CatalogDoorOrWindow) {
    const sashes = plain(piece.getSashes());
    line += field('cutOutShape', text(piece.getCutOutShape())) + field('wallThickness', f(piece.getWallThickness()));
    line += field('wallDistance', f(piece.getWallDistance())) + field('wallCutOutOnBothSides', piece.isWallCutOutOnBothSides());
    line += field('widthDepthDeformable', piece.isWidthDepthDeformable());
    line += field('sashes', sashes.map((sash) => floats(page, [sash.getXAxis(), sash.getYAxis(), sash.getWidth(), sash.getStartAngle(), sash.getEndAngle()])).join(';') + `#${sashes.length}`);
  }
  if (piece instanceof page.CatalogLight) {
    const sources = plain(piece.getLightSources());
    const names = piece.getLightSourceMaterialNames();
    line += field('lightSources', sources.map((source) => floats(page, [source.getX(), source.getY(), source.getZ()]) + `/${source.getColor()}/`
      + (source.getDiameter() === null ? 'null' : f(source.getDiameter()))).join(';') + `#${sources.length}`);
    line += field('lightSourceMaterialNames', names === null ? 'null' : plain(names).join('|'));
  }
  if (piece instanceof page.CatalogShelfUnit) {
    const boxes = plain(piece.getShelfBoxes());
    line += field('shelfElevations', floats(page, piece.getShelfElevations()));
    line += field('shelfBoxes', boxes.map((box) => floats(page, [box.getXLower(), box.getYLower(), box.getZLower(), box.getXUpper(), box.getYUpper(), box.getZUpper()])).join(';')
      + `#${boxes.length}`);
  }
  return line;
}

function textureLine(page, category, texture) {
  const f = (value) => page.Floats.toString(value);
  return 'texture' + field('id', text(texture.getId())) + field('category', text(category.getName())) + field('name', text(texture.getName()))
    + field('image', file(texture.getImage())) + field('width', f(texture.getWidth())) + field('height', f(texture.getHeight()))
    + field('creator', text(texture.getCreator())) + field('modifiable', texture.isModifiable());
}

/** The lines sorted by id (the program's TreeMap: UTF-16 order, as the default string comparison of JavaScript). */
function byId(lines) {
  const id = (line) => line.split('\t')[1];
  return lines.sort((a, b) => (id(a) < id(b) ? -1 : id(a) > id(b) ? 1 : 0));
}

/** The lines of the two catalogues: the furniture sorted by id, then the textures sorted by id. */
export function catalogLines(page, furnitureCatalog, texturesCatalog) {
  const furniture = [];
  for (const category of plain(furnitureCatalog.getCategories())) {
    for (const piece of plain(category.getFurniture())) {
      furniture.push(furnitureLine(page, category, piece));
    }
  }
  const textures = [];
  for (const category of plain(texturesCatalog.getCategories())) {
    for (const texture of plain(category.getTextures())) {
      textures.push(textureLine(page, category, texture));
    }
  }
  return byId(furniture).concat(byId(textures));
}

/** The program's `print` for a later locale: the kind and id, then the fields not in the reference's line of the same id; a line with no reference whole. */
export function differences(lines, reference) {
  return lines.map((line) => {
    const fields = line.split('\t');
    const before = reference.get(fields[1]);
    return before === undefined ? line : fields.slice(0, 2).concat(fields.slice(2).filter((entry) => !before.split('\t').includes(entry))).join('\t');
  });
}
