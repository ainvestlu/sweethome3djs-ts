/*
 * ShadowLines.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the shadow lines of the windows (beta), drawn in the home's 3D view when the home's switch is on (the design
 * docs/superpowers/specs/2026-12-23-shadow-lines-design.md): on the glass of every window and glazed door of the shown levels, two lines, where the shadow of the home's
 * solid geometry ends at the solar noon of the summer solstice and of the winter one, each with the share of the glass in shade.
 */

/**
 * The shadow lines of a home's windows. They are found by ray casting, never from the shadow map: for each of a glass's columns, rays go from the glass toward the sun at the
 * solstice noon against the meshes that cast shadows in the 3D view (the same set the sun's shadow camera draws: every shown ceiling, the walls, the floors, the furniture,
 * the levels the view hides included; glass casts none, and the window piece itself is ignored), and a binary search finds the height at which a ray stops being stopped
 * ({@link ShadowLinesModel.searchColumn}). A window's lines are two ribbons a few millimetres in front of its glass, with a dark outline, and a label sprite each.
 *
 * They are computed again only when the home's solid geometry (the lighting tells {@link #invalidate}), the place (latitude, longitude, time zone, north direction) or the year
 * changes, never per frame, in a timer after the frame that followed the change, so that the drawing is never held up by it.
 */
class ShadowLines {
    /** The group of the lines and labels, in the scene while the lines are attached. */
    public readonly group: ThreeTypes.Group = new Three.Group();
    private readonly home: Home;
    private readonly host: ShadowLines.Host;
    private readonly texts: ShadowLinesModel.Texts;
    private parent: ThreeTypes.Object3D | null = null;
    private results: ShadowLines.WindowResult[] = [];
    private dirty = true;
    private timer: number | null = null;
    private millis = 0;
    private year = NaN;
    private disposed = false;
    private readonly owned: {dispose(): void}[] = [];
    private readonly placeChanged = (): void => {
        this.invalidate();
    };
    private readonly timeChanged = (): void => {
        if (new Date(this.home.getCamera().getTime()).getUTCFullYear() !== this.year) {
            this.invalidate();
        }
    };

    /** Makes the lines of <code>home</code>, asking <code>host</code> for what it knows of the scene, their words in <code>language</code>. */
    public constructor(home: Home, host: ShadowLines.Host, language: string) {
        this.home = home;
        this.host = host;
        this.texts = ShadowLinesModel.textsOf(language);
        this.group.name = ShadowLines.NAME;
        for (const property of ShadowLines.PLACE_PROPERTIES) {
            home.getCompass().addPropertyChangeListener(property, this.placeChanged);
        }
        home.addPropertyChangeListener("CAMERA", this.timeChanged);
        for (const camera of [home.getTopCamera(), home.getObserverCamera()]) {
            camera.addPropertyChangeListener("TIME", this.timeChanged);
        }
    }

    /** Puts the group in <code>parent</code>, a scene (or none: the lines leave the scene they were in). */
    public attach(parent: ThreeTypes.Object3D | null): void {
        this.group.removeFromParent();
        this.parent = parent;
        if (parent != null) {
            parent.add(this.group);
            this.invalidate();
        }
    }

    /** Returns the lines of the last computation, a window each. */
    public getResults(): ShadowLines.WindowResult[] {
        return this.results;
    }

    /** Returns the milliseconds the last computation took. */
    public getComputeMillis(): number {
        return this.millis;
    }

    /** Returns whether a computation waits (a change since the last one). */
    public isPending(): boolean {
        return this.dirty;
    }

    /** The home's solid geometry or its place changed: the lines are computed again at the next quiet frame. */
    public invalidate(): void {
        this.dirty = true;
    }

    /** A frame was drawn after the scene's meshes got their flags: when a change waits, the computation is set to run in a timer, off the frame. */
    public frameDone(): void {
        if (this.dirty && this.timer == null && !this.disposed && this.parent != null) {
            this.timer = this.host.schedule((): void => {
                this.timer = null;
                this.compute();
            }, ShadowLines.DELAY);
        }
    }

    /** Computes the lines now (a test's, or the timer's), draws them and asks a frame. */
    public compute(): void {
        if (this.disposed || !this.dirty) {
            return;
        }
        const started = this.host.now();
        this.dirty = false;
        this.clear();
        this.year = new Date(this.home.getCamera().getTime()).getUTCFullYear();
        this.results = this.parent == null ? [] : this.windowResults();
        for (const result of this.results) {
            this.draw(result);
        }
        // the scene's world matrices are updated by hand (ThreeScene): the group's own, for the labels' places
        this.group.updateMatrixWorld(true);
        this.millis = this.host.now() - started;
        this.host.changed();
    }

    /** Takes the lines out of the scene and frees what they hold; the listeners go too. */
    public dispose(): void {
        if (!this.disposed) {
            this.disposed = true;
            if (this.timer != null) {
                this.host.cancel(this.timer);
                this.timer = null;
            }
            for (const property of ShadowLines.PLACE_PROPERTIES) {
                this.home.getCompass().removePropertyChangeListener(property, this.placeChanged);
            }
            this.home.removePropertyChangeListener("CAMERA", this.timeChanged);
            for (const camera of [this.home.getTopCamera(), this.home.getObserverCamera()]) {
                camera.removePropertyChangeListener("TIME", this.timeChanged);
            }
            this.clear();
            this.group.removeFromParent();
            this.parent = null;
        }
    }

    /** Removes what the last computation drew and frees its geometries, materials and textures. */
    private clear(): void {
        for (const child of this.group.children.slice(0)) {
            this.group.remove(child);
        }
        for (const item of this.owned) {
            item.dispose();
        }
        this.owned.length = 0;
        this.results = [];
    }

    /** Returns every glazed door or window of the shown levels, with its lines, from the home's meshes. */
    private windowResults(): ShadowLines.WindowResult[] {
        const compass = this.home.getCompass();
        const year = this.year;
        const instants = [ShadowLinesModel.seasonInstant(compass, "summer", year), ShadowLinesModel.seasonInstant(compass, "winter", year)];
        const entries = this.host.entries();
        const casters: ShadowLines.Caster[] = [];
        const glass: Record<string, ThreeTypes.Mesh[]> = {};
        for (const entry of entries) {
            entry.mesh.updateWorldMatrix(true, false);
            if (entry.mesh.castShadow && ShadowLines.shown(entry.mesh)) {
                casters.push({entry: entry, box: ShadowLines.boxOf(entry.mesh)});
            } else if (entry.item instanceof HomeDoorOrWindow && ShadowLines.isGlass(entry.mesh)) {
                const id = entry.item.getId();
                (glass[id] = glass[id] !== undefined ? glass[id] : []).push(entry.mesh);
            }
        }
        const results: ShadowLines.WindowResult[] = [];
        const restore = ShadowLines.shadowSides(casters);
        try {
            for (const piece of this.windows(this.home.getFurniture())) {
                const meshes = glass[piece.getId()];
                const frame = meshes !== undefined ? this.frameOf(piece, meshes) : null;
                if (frame != null) {
                    results.push(this.windowResult(piece, ShadowLines.openingOf(frame, casters), instants, casters));
                }
            }
        } finally {
            restore();
        }
        return results;
    }

    /** Returns the glazed doors and windows of <code>pieces</code>, the groups' too, that the view shows: visible, on a viewable and visible level. */
    private windows(pieces: HomePieceOfFurniture[]): HomeDoorOrWindow[] {
        const found: HomeDoorOrWindow[] = [];
        for (const piece of pieces) {
            if (piece instanceof HomeFurnitureGroup) {
                found.push(...this.windows(piece.getFurniture()));
            } else if (piece instanceof HomeDoorOrWindow && piece.isVisible()) {
                const level = piece.getLevel();
                if (level == null || level.isViewableAndVisible()) {
                    found.push(piece);
                }
            }
        }
        return found;
    }

    /**
     * Returns the glass of <code>piece</code> from its transparent <code>meshes</code>: the window's frame in the plan (the point of its centre, the unit vectors along its width and
     * toward its front), the glass's extent along the width, its height range and the depth of the plane of its outer face, in cm; the outward side (+1 front, -1 back) is the one that leaves the rooms of
     * the level, else the back; null when the meshes hold no vertex.
     */
    private frameOf(piece: HomeDoorOrWindow, meshes: ThreeTypes.Mesh[]): ShadowLines.Frame | null {
        const angle = piece.getAngle();
        const right = [Math.cos(angle), Math.sin(angle)];
        const front = [-Math.sin(angle), Math.cos(angle)];
        const point = new Three.Vector3();
        const low = [Infinity, Infinity, Infinity];
        const high = [-Infinity, -Infinity, -Infinity];
        for (const mesh of meshes) {
            const positions = mesh.geometry.getAttribute("position");
            for (let i = 0; i < positions.count; i++) {
                point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
                const along = [(point.x - piece.getX()) * right[0] + (point.z - piece.getY()) * right[1], (point.x - piece.getX()) * front[0] + (point.z - piece.getY()) * front[1],
                    point.y];
                for (let k = 0; k < 3; k++) {
                    low[k] = Math.min(low[k], along[k]);
                    high[k] = Math.max(high[k], along[k]);
                }
            }
        }
        if (!(high[0] > low[0] && high[2] > low[2])) {
            return null;
        }
        const side = this.outwardSide(piece, right, front, (low[1] + high[1]) / 2);
        // the plane of the glass's outer face: what a person looking at the window sees, and what an overhang's projection is measured from
        return {piece: piece, right: right, front: front, left: low[0], width: high[0] - low[0], depth: side > 0 ? high[1] : low[1], bottom: low[2], height: high[2] - low[2],
            side: side};
    }

    /** Returns +1 when the window's front faces out of the rooms of its level, -1 when its back does (the default: neither side, or both, is inside a room). */
    private outwardSide(piece: HomeDoorOrWindow, right: number[], front: number[], depth: number): number {
        const inside = (side: number): boolean => {
            const x = piece.getX() + front[0] * (depth + side * ShadowLines.PROBE);
            const y = piece.getY() + front[1] * (depth + side * ShadowLines.PROBE);
            return this.home.getRooms().some((room: Room): boolean => room.isAtLevel(piece.getLevel()) && room.containsPoint(x, y, 0));
        };
        const inFront = inside(1);
        const behind = inside(-1);
        return !inFront && behind ? 1 : -1;
    }

    /** Returns the two seasons' lines of the window <code>piece</code> of glass <code>frame</code>, against <code>casters</code>. */
    private windowResult(piece: HomeDoorOrWindow, frame: ShadowLines.Frame, instants: ShadowLinesModel.Instant[], casters: ShadowLines.Caster[]): ShadowLines.WindowResult {
        const compass = this.home.getCompass();
        const north = compass.getNorthDirection();
        const normal = [frame.front[0] * frame.side, frame.front[1] * frame.side];
        const normalAzimuth = ShadowLinesModel.azimuthOf(normal[0], normal[1], north);
        const others = casters.filter((caster: ShadowLines.Caster): boolean => caster.entry.item !== piece);
        const seasons = instants.map((instant: ShadowLinesModel.Instant): ShadowLines.SeasonResult => {
            const gamma = ShadowLinesModel.gammaOf(instant.sun.azimuth, normalAzimuth);
            const profile = ShadowLinesModel.profileAngle(instant.sun.elevation, gamma);
            if (profile === null) {
                return {season: instant.season, instant: instant, gamma: gamma, profile: null, share: null, columns: [], label: ShadowLinesModel.labelOf(this.texts, instant.season, null),
                    detail: ShadowLinesModel.detailOf(this.texts, instant.season, instant, null, null)};
            }
            const columns = this.columns(frame, normal, instant.sun.direction, others);
            const share = ShadowLinesModel.shadedShare(columns, frame.height);
            return {season: instant.season, instant: instant, gamma: gamma, profile: profile, share: share, columns: columns, label: ShadowLinesModel.labelOf(this.texts, instant.season, share),
                detail: ShadowLinesModel.detailOf(this.texts, instant.season, instant, profile, share)};
        });
        return {piece: piece, frame: frame, normalAzimuth: normalAzimuth, seasons: seasons};
    }

    /** Returns the columns of the glass against the casters that the sun's rays toward <code>toSun</code> can meet. */
    private columns(frame: ShadowLines.Frame, normal: number[], toSun: number[], casters: ShadowLines.Caster[]): ShadowLinesModel.Column[] {
        const count = ShadowLinesModel.columnsFor(frame.width);
        const raycaster = new Three.Raycaster();
        raycaster.near = 0.01;
        raycaster.far = ShadowLines.REACH;
        const direction = new Three.Vector3(toSun[0], toSun[1], toSun[2]);
        // only the casters whose box meets the glass's rectangle swept toward the sun can stop a ray from it
        const corners = [frame.left, frame.left + frame.width].map((u: number): number[] => ShadowLines.worldOf(frame, u, frame.depth, frame.bottom, normal, 0));
        const sweep = new Three.Box3();
        for (const corner of corners) {
            for (const h of [0, frame.height]) {
                sweep.expandByPoint(new Three.Vector3(corner[0], corner[1] + h, corner[2]));
                sweep.expandByPoint(new Three.Vector3(corner[0] + toSun[0] * ShadowLines.REACH, corner[1] + h + toSun[1] * ShadowLines.REACH, corner[2] + toSun[2] * ShadowLines.REACH));
            }
        }
        const near = casters.filter((caster: ShadowLines.Caster): boolean => caster.box.intersectsBox(sweep));
        const hits: ThreeTypes.Intersection[] = [];
        const origin = new Three.Vector3();
        const columns: ShadowLinesModel.Column[] = [];
        for (let i = 0; i < count; i++) {
            const x = ShadowLinesModel.INSET + (frame.width - 2 * ShadowLinesModel.INSET) * i / (count - 1);
            columns.push(ShadowLinesModel.searchColumn((height: number): boolean => {
                const at = ShadowLines.worldOf(frame, frame.left + x, frame.depth, frame.bottom + height, normal, ShadowLines.START);
                origin.set(at[0], at[1], at[2]);
                raycaster.set(origin, direction);
                hits.length = 0;
                for (const caster of near) {
                    caster.entry.mesh.raycast(raycaster, hits);
                    if (hits.length > 0) {
                        return true;
                    }
                }
                return false;
            }, frame.height, x));
        }
        return columns;
    }

    /** Draws the lines and labels of <code>result</code> into the group. */
    private draw(result: ShadowLines.WindowResult): void {
        const frame = result.frame;
        const normal = [frame.front[0] * frame.side, frame.front[1] * frame.side];
        const colors = {summer: ShadowLinesModel.SUMMER_COLOR, winter: ShadowLinesModel.WINTER_COLOR};
        for (const season of result.seasons) {
            const color = season.season === "summer" ? colors.summer : colors.winter;
            let labelHeight = season.season === "summer" ? frame.height * 0.75 : frame.height * 0.25;
            if (season.columns.length > 0) {
                const points = season.columns.map((column: ShadowLinesModel.Column): number[] => ShadowLines.worldOf(frame, frame.left + column.x, frame.depth, frame.bottom + column.height,
                    normal, ShadowLinesModel.LIFT));
                this.ribbon(points, ShadowLinesModel.RIBBON + ShadowLinesModel.OUTLINE, ShadowLinesModel.OUTLINE_COLOR, -1, normal);
                this.ribbon(points, ShadowLinesModel.RIBBON, color, -3, normal);
                const middle = season.columns[Math.floor(season.columns.length / 2)].height;
                labelHeight = Math.max(ShadowLines.LABEL_HEIGHT, Math.min(frame.height - ShadowLines.LABEL_HEIGHT, middle + (season.season === "summer" ? 1 : -1) * ShadowLines.LABEL_HEIGHT));
            }
            this.label(season.label, color, ShadowLines.worldOf(frame, frame.left + frame.width / 2, frame.depth, frame.bottom + labelHeight, normal, ShadowLines.LABEL_LIFT));
        }
    }

    /** Adds a ribbon along <code>points</code> (world points), <code>height</code> cm high, of <code>color</code>, its polygon offset <code>offset</code>. */
    private ribbon(points: number[][], height: number, color: number, offset: number, normal: number[]): void {
        const positions: number[] = [];
        const indices: number[] = [];
        points.forEach((p: number[], i: number): void => {
            positions.push(p[0], p[1] + height / 2, p[2], p[0], p[1] - height / 2, p[2]);
            if (i > 0) {
                const k = 2 * (i - 1);
                indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
            }
        });
        const geometry = new Three.BufferGeometry();
        geometry.setAttribute("position", new Three.BufferAttribute(new Float32Array(positions), 3));
        geometry.setIndex(indices);
        const material = new Three.MeshBasicMaterial({color: color, side: Three.DoubleSide, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: offset,
            polygonOffsetUnits: offset});
        const mesh = new Three.Mesh(geometry, material);
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.name = ShadowLines.NAME + "-ribbon";
        this.owned.push(geometry, material);
        this.group.add(mesh);
    }

    /** Adds the label <code>text</code> as a sprite at the world point <code>at</code>. */
    private label(text: string, color: number, at: number[]): void {
        const label = this.host.label(text, color);
        if (label != null) {
            const material = new Three.SpriteMaterial({map: label.texture, toneMapped: false, fog: false});
            const sprite = new Three.Sprite(material);
            sprite.position.set(at[0], at[1], at[2]);
            sprite.scale.set(ShadowLines.LABEL_HEIGHT * label.aspect, ShadowLines.LABEL_HEIGHT, 1);
            sprite.name = ShadowLines.NAME + "-label";
            this.owned.push(material, label.texture);
            this.group.add(sprite);
        }
    }
}

namespace ShadowLines {
    /** The group's name. */
    export const NAME = "shadow-lines";
    /** The compass properties that move the solstice noons or turn the walls toward them. */
    export const PLACE_PROPERTIES: readonly string[] = ["LATITUDE", "LONGITUDE", "TIME_ZONE", "NORTH_DIRECTION"];
    /** The wait (ms) after a frame before a change is computed. */
    export const DELAY = 60;
    /** How far (cm) a ray looks for a caster: the sun's shadow camera's reach is 100 m, a shadow beyond 50 m of a window is of no use to a bioclimatic design. */
    export const REACH = 5000;
    /** The rays start this far (cm) in front of the glass plane. */
    export const START = 0.1;
    /** A label's height (cm) and how far in front of the glass it stands. */
    export const LABEL_HEIGHT = 7;
    export const LABEL_LIFT = 1.5;
    /** The wall opening is looked for along the normal this far (cm) and in steps of this many cm from the glass's middle. */
    export const OPENING_REACH = 200;
    export const OPENING_STEP = 2;
    /** A label's picture: its height in pixels and the padding at each end of its text. */
    export const LABEL_PIXELS = 40;
    export const LABEL_PADDING = 14;
    /** How far (cm) from the glass plane a room is looked for to find the outward side. */
    export const PROBE = 25;

    /** What the lighting tells the lines of the scene: its meshes, a frame, the clock and the timers (a test sets them), the labels' pictures. */
    export interface Host {
        /** The meshes of the home's scene (not the background's) and the item each belongs to. */
        entries(): Entry[];
        /** The lines changed: draw a frame. */
        changed(): void;
        now(): number;
        schedule(callback: () => void, delay: number): number;
        cancel(handle: number): void;
        /** A texture of <code>text</code> on a dark plate with a border of <code>color</code>, and its width over its height; null when the page cannot draw one. */
        label(text: string, color: number): {texture: ThreeTypes.Texture; aspect: number} | null;
    }

    export interface Entry {
        mesh: ThreeTypes.Mesh;
        item: object | null;
    }

    export interface Caster {
        entry: Entry;
        box: ThreeTypes.Box3;
    }

    /** A window's glass in the plan and in height: all in cm; <code>left</code> is the glass's left end along <code>right</code> from the piece's centre, <code>bottom</code> its world height. */
    export interface Frame {
        piece: HomeDoorOrWindow;
        right: number[];
        front: number[];
        left: number;
        width: number;
        depth: number;
        bottom: number;
        height: number;
        side: number;
    }

    export interface SeasonResult {
        season: ShadowLinesModel.Season;
        instant: ShadowLinesModel.Instant;
        gamma: number;
        profile: number | null;
        share: number | null;
        columns: ShadowLinesModel.Column[];
        label: string;
        detail: string;
    }

    export interface WindowResult {
        piece: HomeDoorOrWindow;
        frame: Frame;
        normalAzimuth: number;
        seasons: SeasonResult[];
    }

    /**
     * Returns a label's texture and its width over its height: <code>text</code> in white on a dark plate with a border of <code>color</code>, drawn with the canvas of
     * <code>document</code>; null without a document or a 2D context.
     */
    export function canvasLabel(document: Document | null, text: string, color: number): {texture: ThreeTypes.Texture; aspect: number} | null {
        const canvas = document != null ? document.createElement("canvas") : null;
        const context = canvas != null ? canvas.getContext("2d") : null;
        if (canvas == null || context == null) {
            return null;
        }
        const font = "600 26px system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif";
        context.font = font;
        canvas.width = Math.ceil(context.measureText(text).width) + 2 * LABEL_PADDING;
        canvas.height = LABEL_PIXELS;
        // a new size clears the context's state
        context.font = font;
        context.fillStyle = "rgba(20, 26, 36, 0.88)";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.strokeStyle = "#" + ("000000" + color.toString(16)).slice(-6);
        context.lineWidth = 4;
        context.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
        context.fillStyle = "#f2f4f8";
        context.textBaseline = "middle";
        context.fillText(text, LABEL_PADDING, canvas.height / 2 + 1);
        const texture = new Three.Texture(canvas);
        texture.colorSpace = Three.SRGBColorSpace;
        texture.needsUpdate = true;
        return {texture: texture, aspect: canvas.width / canvas.height};
    }

    /**
     * Returns <code>frame</code> cut to the part of its glass that is seen through the wall's opening: the walls (alone: a tree or a piece of furniture in front of the window does not
     * make the opening smaller) are cast against along the window's outward normal, from the glass's middle outward to each of its four edges, and the last clear place is found to
     * {@link ShadowLinesModel.TOLERANCE}. The model's frame hides the wall beyond its opening, but the wall's hole can be narrower than the glass (the catalogue's window: 98 cm
     * of 113); without the cut the glass's edges would read as shaded by the wall. A frame with no opening at its middle (a window not set in a wall) is returned as it is.
     */
    export function openingOf(frame: Frame, casters: Caster[]): Frame {
        const walls = casters.filter((caster: Caster): boolean => caster.entry.item instanceof Wall && caster.entry.item.getLevel() === frame.piece.getLevel());
        const normal = [frame.front[0] * frame.side, frame.front[1] * frame.side];
        const raycaster = new Three.Raycaster();
        raycaster.near = 0.01;
        raycaster.far = OPENING_REACH;
        const direction = new Three.Vector3(normal[0], 0, normal[1]);
        const origin = new Three.Vector3();
        const hits: ThreeTypes.Intersection[] = [];
        const clear = (u: number, h: number): boolean => {
            const at = worldOf(frame, frame.left + u, frame.depth, frame.bottom + h, normal, START);
            origin.set(at[0], at[1], at[2]);
            raycaster.set(origin, direction);
            hits.length = 0;
            return !walls.some((wall: Caster): boolean => {
                wall.entry.mesh.raycast(raycaster, hits);
                return hits.length > 0;
            });
        };
        const middle = [frame.width / 2, frame.height / 2];
        if (!clear(middle[0], middle[1])) {
            return frame;
        }
        // from the middle toward an end: the last clear distance, found by steps then bisected
        const reach = (limit: number, at: (distance: number) => boolean): number => {
            let good = 0;
            let bad = -1;
            for (let d = OPENING_STEP; d <= limit && bad < 0; d += OPENING_STEP) {
                if (at(d)) {
                    good = d;
                } else {
                    bad = d;
                }
            }
            if (bad < 0) {
                return limit;
            }
            while (bad - good > ShadowLinesModel.TOLERANCE) {
                const half = (good + bad) / 2;
                if (at(half)) {
                    good = half;
                } else {
                    bad = half;
                }
            }
            return good;
        };
        const left = reach(middle[0], (d: number): boolean => clear(middle[0] - d, middle[1]));
        const right = reach(middle[0], (d: number): boolean => clear(middle[0] + d, middle[1]));
        const down = reach(middle[1], (d: number): boolean => clear(middle[0], middle[1] - d));
        const up = reach(middle[1], (d: number): boolean => clear(middle[0], middle[1] + d));
        return {piece: frame.piece, right: frame.right, front: frame.front, left: frame.left + middle[0] - left, width: left + right, depth: frame.depth,
            bottom: frame.bottom + middle[1] - down, height: down + up, side: frame.side};
    }

    /** Returns the world point at <code>u</code> along the piece's width, <code>v</code> along its depth and the height <code>h</code>, moved <code>lift</code> cm along <code>normal</code>. */
    export function worldOf(frame: Frame, u: number, v: number, h: number, normal: number[], lift: number): number[] {
        const x = frame.piece.getX() + frame.right[0] * u + frame.front[0] * v + normal[0] * lift;
        const z = frame.piece.getY() + frame.right[1] * u + frame.front[1] * v + normal[1] * lift;
        return [x, h, z];
    }

    /** Returns true when <code>mesh</code> and every object above it are visible. */
    export function shown(mesh: ThreeTypes.Object3D): boolean {
        let current: ThreeTypes.Object3D | null = mesh;
        while (current != null) {
            if (!current.visible) {
                return false;
            }
            current = current.parent;
        }
        return true;
    }

    /** Returns true for a mesh of a visible pane of glass: its material is transparent and it casts no shadow. */
    export function isGlass(mesh: ThreeTypes.Mesh): boolean {
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        return mesh.visible && materials.some((material: ThreeTypes.Material): boolean => material.transparent);
    }

    /** Returns the world box of <code>mesh</code>. */
    export function boxOf(mesh: ThreeTypes.Mesh): ThreeTypes.Box3 {
        if (mesh.geometry.boundingBox == null) {
            mesh.geometry.computeBoundingBox();
        }
        return new Three.Box3().copy(mesh.geometry.boundingBox as ThreeTypes.Box3).applyMatrix4(mesh.matrixWorld);
    }

    /**
     * Gives the materials of the casters the side the sun's shadow camera draws them by (their shadow side: Three.js's shadowSide, else the opposite of the side drawn), so that a ray stops
     * at the same faces the shadow map does, and returns what puts them back.
     */
    export function shadowSides(casters: Caster[]): () => void {
        const saved: {material: ThreeTypes.Material; side: ThreeTypes.Side}[] = [];
        const seen: Record<number, boolean> = {};
        for (const caster of casters) {
            const mesh = caster.entry.mesh;
            for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
                if (seen[material.id] !== true) {
                    seen[material.id] = true;
                    saved.push({material: material, side: material.side});
                    const opposite = material.side === Three.FrontSide ? Three.BackSide : material.side === Three.BackSide ? Three.FrontSide : Three.DoubleSide;
                    material.side = material.shadowSide !== null ? material.shadowSide : opposite;
                }
            }
        }
        return (): void => {
            for (const entry of saved) {
                entry.material.side = entry.side;
            }
        };
    }
}
