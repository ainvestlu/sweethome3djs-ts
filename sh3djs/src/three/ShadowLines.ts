/*
 * ShadowLines.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the shadow lines of the windows (beta), drawn in the home's 3D view when the home's switch is on (the design
 * docs/superpowers/specs/2026-12-23-shadow-lines-design.md): on the glass of every window and glazed door of the shown levels, two lines, where the shadow of the home's
 * solid geometry ends at the solar noon of the summer solstice and of the winter one, each with the share of the glass in shade.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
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
    private readonly language: string;
    private parent: ThreeTypes.Object3D | null = null;
    private results: ShadowLines.WindowResult[] = [];
    private dirty = true;
    private timer: number | null = null;
    private millis = 0;
    private year = NaN;
    private job: ShadowLines.Job | null = null;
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
        this.language = language;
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
        this.job = null;
    }

    /** A frame was drawn after the scene's meshes got their flags: when a change waits, the computation is set to run in a timer, off the frame. */
    public frameDone(): void {
        if (this.dirty && this.timer == null && !this.disposed && this.parent != null) {
            this.timer = this.host.schedule((): void => {
                this.timer = null;
                this.compute(ShadowLines.CHUNK);
            }, ShadowLines.DELAY);
        }
    }

    /**
     * Computes the lines now (a test's, or the timer's), draws them and asks a frame. With a <code>budget</code> (ms) the work stops after the window that goes over it and goes on in
     * a timer, so that a large home never holds one task for long; a change meanwhile starts it again.
     */
    public compute(budget = Infinity): void {
        if (this.disposed || !this.dirty) {
            return;
        }
        const started = this.host.now();
        if (this.job == null) {
            this.year = new Date(this.home.getCamera().getTime()).getUTCFullYear();
            this.job = this.parent == null ? {pieces: [], glass: {}, casters: [], instants: [], results: [], index: 0, elapsed: 0} : this.begin();
        }
        const job = this.job;
        const restore = ShadowLines.shadowSides(job.casters);
        try {
            let first = true;
            while (job.index < job.pieces.length && (first || this.host.now() - started < budget)) {
                first = false;
                const result = this.windowOf(job, job.pieces[job.index]);
                if (result != null) {
                    job.results.push(result);
                }
                job.index++;
            }
        } finally {
            restore();
        }
        job.elapsed += this.host.now() - started;
        if (job.index < job.pieces.length) {
            this.timer = this.host.schedule((): void => {
                this.timer = null;
                this.compute(budget);
            }, 0);
            return;
        }
        this.job = null;
        this.dirty = false;
        this.clear();
        this.results = job.results;
        for (const result of this.results) {
            this.draw(result);
        }
        // the scene's world matrices are updated by hand (ThreeScene): the group's own, for the labels' places
        this.group.updateMatrixWorld(true);
        this.millis = job.elapsed;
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

    /** Starts a computation: the seasons' instants, the casters and the glass of every glazed door or window of the shown levels, from the home's meshes. */
    private begin(): ShadowLines.Job {
        const compass = this.home.getCompass();
        const instants = [ShadowLinesModel.seasonInstant(compass, "summer", this.year), ShadowLinesModel.seasonInstant(compass, "winter", this.year)];
        const casters: ShadowLines.Caster[] = [];
        const glass: Record<string, ThreeTypes.Mesh[]> = {};
        for (const entry of this.host.entries()) {
            entry.mesh.updateWorldMatrix(true, false);
            if ((entry.mesh.castShadow || entry.isWithheld === true) && ShadowLines.shown(entry.mesh)) {
                casters.push({entry: entry, box: ShadowLines.boxOf(entry.mesh)});
            } else if (entry.item instanceof HomeDoorOrWindow && ShadowLines.isGlass(entry.mesh)) {
                const id = entry.item.getId();
                (glass[id] = glass[id] !== undefined ? glass[id] : []).push(entry.mesh);
            }
        }
        return {pieces: this.windows(this.home.getFurniture()), glass: glass, casters: casters, instants: instants, results: [], index: 0, elapsed: 0};
    }

    /** Returns the lines of the window <code>piece</code> of the job (the casters' materials are cast by their shadow side meanwhile); null when it has no glass in the view. */
    private windowOf(job: ShadowLines.Job, piece: HomeDoorOrWindow): ShadowLines.WindowResult | null {
        const meshes = job.glass[piece.getId()];
        if (meshes === undefined) {
            return null;
        }
        if (piece.getPitch() !== 0 || piece.getRoll() !== 0) {
            return {piece: piece, frame: null, normalAzimuth: 0, seasons: [], notes: [this.texts.tilted], manual: false, guessed: false};
        }
        const foreign: ThreeTypes.Mesh[] = [];
        for (const id of Object.keys(job.glass)) {
            if (id !== piece.getId()) {
                foreign.push(...job.glass[id]);
            }
        }
        const frame = this.frameOf(piece, meshes, job.casters, foreign);
        return frame != null ? this.windowResult(piece, ShadowLines.openingOf(frame, job.casters), job.instants, job.casters) : null;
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
    private frameOf(piece: HomeDoorOrWindow, meshes: ThreeTypes.Mesh[], casters: ShadowLines.Caster[], foreign: ThreeTypes.Mesh[]): ShadowLines.Frame | null {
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
        const outward = this.outwardSide(piece, right, front, [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2, (low[2] + high[2]) / 2], casters,
            [high[2] - ShadowLines.SIDE_BELOW_HEAD, (low[2] + high[2]) / 2, low[2] + ShadowLines.SIDE_ABOVE_SILL], foreign);
        // the plane of the glass's outer face: what a person looking at the window sees, and what an overhang's projection is measured from
        return {piece: piece, right: right, front: front, left: low[0], width: high[0] - low[0], depth: outward.side > 0 ? high[1] : low[1], bottom: low[2], height: high[2] - low[2],
            side: outward.side, guessed: outward.guessed};
    }

    /**
     * Returns +1 when the window's front faces out of the house, -1 when its back does. The owner's choice (the home's property, "Outside is" in the detail) comes first. Then the rooms
     * of the level: when exactly one side of the wall (looked at beyond the wall's thickness) is in a room, the other is the outside. Then the geometry: from three heights of the glass
     * a fan of {@link ShadowLines.FAN} horizontal rays across +-60 degrees goes each way, with one ray tilted 30 degrees up, against the casters and the glass of the other windows
     * (the window's own meshes apart; a hit nearer than {@link ShadowLines.SIDE_NEAR} cm is the wall's own reveal or a board); a ray escapes when it meets nothing within
     * {@link ShadowLines.SIDE_REACH} cm. A side where at most a third of the horizontal rays escape is walled in; when exactly one is, it is the inside. When both are, the side where more rays escape is the outside.
     * Otherwise (neither walled in, or as many rays out on both) the back, flagged as a guess for the detail and the label to say so. Returns the side and whether it was guessed.
     */
    private outwardSide(piece: HomeDoorOrWindow, right: number[], front: number[], middle: number[], casters: ShadowLines.Caster[], heights: number[], foreign: ThreeTypes.Mesh[]): {side: number; guessed: boolean} {
        const chosen = ShadowLinesModel.outsideOf(this.home, piece.getId());
        if (chosen != null) {
            return {side: chosen === "front" ? 1 : -1, guessed: false};
        }
        const along = (distance: number, height: number): number[] => [piece.getX() + right[0] * middle[0] + front[0] * (middle[1] + distance), height,
            piece.getY() + right[1] * middle[0] + front[1] * (middle[1] + distance)];
        const others = casters.filter((caster: ShadowLines.Caster): boolean => caster.entry.item !== piece);
        const wall = ShadowLines.wallOf(piece, others.map((caster: ShadowLines.Caster): object | null => caster.entry.item));
        const probe = Math.max(ShadowLines.PROBE, (wall != null ? wall.getThickness() / 2 : 0) + 10);
        const roomAt = (side: number): Room | null => {
            const at = along(side * probe, 0);
            const rooms = this.home.getRooms().filter((room: Room): boolean => room.isAtLevel(piece.getLevel()) && room.containsPoint(at[0], at[2], 0));
            return rooms.length > 0 ? rooms[0] : null;
        };
        const inFront = roomAt(1);
        const behindRoom = roomAt(-1);
        if ((inFront == null) !== (behindRoom == null)) {
            return {side: inFront != null ? -1 : 1, guessed: false};
        }
        const raycaster = new Three.Raycaster();
        raycaster.near = ShadowLines.SIDE_NEAR;
        raycaster.far = ShadowLines.SIDE_REACH;
        const hits: ThreeTypes.Intersection[] = [];
        const escapes = (side: number): number[] => {
            let count = 0;
            let up = 0;
            const rays: number[][] = [];
            for (const height of heights) {
                for (let i = 0; i < ShadowLines.FAN; i++) {
                    const turn = (i / (ShadowLines.FAN - 1) * 2 - 1) * ShadowLines.FAN_ANGLE;
                    rays.push([height, turn, 0]);
                }
            }
            rays.push([heights[1], 0, ShadowLines.TILT]);
            for (const ray of rays) {
                const start = along(0, ray[0]);
                const dx = front[0] * side;
                const dz = front[1] * side;
                const flat = Math.cos(ray[2]);
                raycaster.set(new Three.Vector3(start[0], start[1], start[2]), new Three.Vector3((dx * Math.cos(ray[1]) - dz * Math.sin(ray[1])) * flat, Math.sin(ray[2]),
                    (dx * Math.sin(ray[1]) + dz * Math.cos(ray[1])) * flat));
                let hit = false;
                for (let k = 0; k < others.length && !hit; k++) {
                    hits.length = 0;
                    others[k].entry.mesh.raycast(raycaster, hits);
                    hit = hits.length > 0;
                }
                // the glass of the other windows stops the rays too (a container's inside would escape through the window of the opposite wall), seen from either face
                for (let k = 0; k < foreign.length && !hit; k++) {
                    hits.length = 0;
                    foreign[k].raycast(raycaster, hits);
                    hit = hits.length > 0;
                }
                if (!hit) {
                    count += ray[2] === 0 ? 1 : 0;
                    up += ray[2] === 0 ? 0 : 1;
                }
            }
            return [count, up];
        };
        const sides: {material: ThreeTypes.Material; side: ThreeTypes.Side}[] = [];
        // the pool shares one glass material between panes and windows: save each material once, or the second save would record DoubleSide and keep it
        const seenGlass: {[id: number]: boolean} = {};
        for (const mesh of foreign) {
            for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
                if (seenGlass[material.id] !== true) {
                    seenGlass[material.id] = true;
                    sides.push({material: material, side: material.side});
                    material.side = Three.DoubleSide;
                }
            }
        }
        let ahead: number[];
        let behind: number[];
        try {
            ahead = escapes(1);
            behind = escapes(-1);
        } finally {
            for (let i = sides.length - 1; i >= 0; i--) {
                sides[i].material.side = sides[i].side;
            }
        }
        // a side is walled in when at most a third of its horizontal rays escape; only a walled-in side can be the inside (a lone overhang or slat outside never turns the window round)
        const walledAhead = ahead[0] * 3 <= heights.length * ShadowLines.FAN;
        const walledBehind = behind[0] * 3 <= heights.length * ShadowLines.FAN;
        if (walledAhead !== walledBehind) {
            return {side: walledAhead ? -1 : 1, guessed: false};
        }
        if (!walledAhead) {
            // no wall tells them apart (no roof drawn, a lone window): the back, a guess; the owner's choice settles it
            return {side: -1, guessed: true};
        }
        // both walled in (a patio between two containers, a wall across the way): the side that lets more rays out, the sky included, is the outside; when they let out as many, or only the one tilted ray
        // tells them apart, it is a guess (the back or the tilted ray's choice): a room's ceiling says nothing here, a covered patio and a house whose ceiling is hidden look the same
        const outAhead = ahead[0] + ahead[1];
        const outBehind = behind[0] + behind[1];
        if (outAhead !== outBehind) {
            // decided by the horizontal rays: sure; decided by the single tilted ray alone (the horizontal counts equal): a guess
            return {side: outAhead > outBehind ? 1 : -1, guessed: ahead[0] === behind[0]};
        }
        return {side: -1, guessed: true};
    }

    /** Returns the two seasons' lines of the window <code>piece</code> of glass <code>frame</code>, against <code>casters</code>. */
    private windowResult(piece: HomeDoorOrWindow, frame: ShadowLines.Frame, instants: ShadowLinesModel.Instant[], casters: ShadowLines.Caster[]): ShadowLines.WindowResult {
        const compass = this.home.getCompass();
        const north = compass.getNorthDirection();
        const manual = ShadowLinesModel.outsideOf(this.home, piece.getId()) != null;
        const normal = [frame.front[0] * frame.side, frame.front[1] * frame.side];
        const normalAzimuth = ShadowLinesModel.azimuthOf(normal[0], normal[1], north);
        const others = casters.filter((caster: ShadowLines.Caster): boolean => caster.entry.item !== piece);
        const seasons = instants.map((instant: ShadowLinesModel.Instant): ShadowLines.SeasonResult => {
            const gamma = ShadowLinesModel.gammaOf(instant.sun.azimuth, normalAzimuth);
            const profile = ShadowLinesModel.profileAngle(instant.sun.elevation, gamma);
            if (profile == null) {
                return {season: instant.season, instant: instant, gamma: gamma, profile: null, share: null, columns: [], label: ShadowLinesModel.labelOf(this.texts, instant.season, null, frame.guessed),
                    detail: ShadowLinesModel.detailOf(this.texts, instant.season, instant, null, null)};
            }
            const columns = this.columns(frame, normal, instant.sun.direction, others);
            const share = ShadowLinesModel.shadedShare(columns, frame.height);
            return {season: instant.season, instant: instant, gamma: gamma, profile: profile, share: share, columns: columns, label: ShadowLinesModel.labelOf(this.texts, instant.season, share, frame.guessed),
                detail: ShadowLinesModel.detailOf(this.texts, instant.season, instant, profile, share)};
        });
        return {piece: piece, frame: frame, normalAzimuth: normalAzimuth, seasons: seasons, notes: [ShadowLinesModel.facingOf(this.texts, normalAzimuth, frame.side > 0, manual, frame.guessed)], manual: manual, guessed: frame.guessed};
    }

    /** Returns the columns of the glass against the casters that the sun's rays toward <code>toSun</code> can meet, the steps of the shadow along the width included. */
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
        const columnAt = (x: number): ShadowLinesModel.Column => ShadowLinesModel.searchColumn((height: number): boolean => {
            const at = ShadowLines.worldOf(frame, frame.left + x, frame.depth, frame.bottom + height, normal, ShadowLines.START);
            origin.set(at[0], at[1], at[2]);
            raycaster.set(origin, direction);
            for (const caster of near) {
                hits.length = 0;
                caster.entry.mesh.raycast(raycaster, hits);
                if (hits.length > 0) {
                    return true;
                }
            }
            return false;
        }, frame.height, x);
        const columns: ShadowLinesModel.Column[] = [];
        for (let i = 0; i < count; i++) {
            columns.push(columnAt(ShadowLinesModel.INSET + (frame.width - 2 * ShadowLinesModel.INSET) * i / (count - 1)));
        }
        return near.length === 0 ? columns : ShadowLinesModel.refineColumns(columns, columnAt);
    }

    /** Draws the lines and labels of <code>result</code> into the group. */
    private draw(result: ShadowLines.WindowResult): void {
        const frame = result.frame;
        if (frame == null) {
            return;
        }
        const normal = [frame.front[0] * frame.side, frame.front[1] * frame.side];
        for (const season of result.seasons) {
            const color = season.season === "summer" ? ShadowLinesModel.SUMMER_COLOR : ShadowLinesModel.WINTER_COLOR;
            const name = season.season === "summer" ? this.texts.summer : this.texts.winter;
            let labelHeight = season.season === "summer" ? frame.height * 0.75 : frame.height * 0.25;
            if (season.columns.length > 0) {
                const at = (height: number, column: ShadowLinesModel.Column): number[] => ShadowLines.worldOf(frame, frame.left + column.x, frame.depth, frame.bottom + height, normal,
                    ShadowLinesModel.LIFT);
                const points = season.columns.map((column: ShadowLinesModel.Column): number[] => at(column.height, column));
                this.ribbon(points, ShadowLinesModel.RIBBON + ShadowLinesModel.OUTLINE, ShadowLinesModel.OUTLINE_COLOR, -1, normal, 1);
                this.ribbon(points, ShadowLinesModel.RIBBON, color, -3, normal, 1);
                const middle = season.columns[Math.floor(season.columns.length / 2)].height;
                labelHeight = Math.max(ShadowLines.LABEL_HEIGHT, Math.min(frame.height - ShadowLines.LABEL_HEIGHT, middle + (season.season === "summer" ? 1 : -1) * ShadowLines.LABEL_HEIGHT));
                if (middle >= frame.height - 1) {
                    // the line is at the head, behind the frame: the label stays under it, clear of the frame
                    labelHeight = Math.min(labelHeight, frame.height - 2 * ShadowLines.LABEL_HEIGHT);
                }
                // bands of shade in the middle of the glass (a rod, a slat): their edges, faint, the highest four bands; the label says how many more there are
                for (let k = 0; k < ShadowLines.BANDS; k++) {
                    const banded = season.columns.filter((column: ShadowLinesModel.Column): boolean => column.bands.length > k);
                    if (banded.length > 0) {
                        for (const edge of [0, 1]) {
                            this.ribbon(banded.map((column: ShadowLinesModel.Column): number[] => at(column.bands[k][edge], column)), ShadowLinesModel.RIBBON, color, -2, normal, ShadowLines.FAINT);
                        }
                        if (k === 0) {
                            const first = banded[Math.floor(banded.length / 2)];
                            const height = Math.max(ShadowLines.LABEL_HEIGHT, Math.min(frame.height - ShadowLines.LABEL_HEIGHT, first.bands[0][1] + ShadowLines.LABEL_HEIGHT));
                            const extra = season.columns.reduce((most: number, column: ShadowLinesModel.Column): number => Math.max(most, column.bands.length), 0) - ShadowLines.BANDS;
                            this.label(name + this.texts.colon + " " + this.texts.band + (extra > 0 ? " +" + extra + " " + this.texts.more : ""), color, ShadowLines.worldOf(frame, frame.left + first.x, frame.depth, frame.bottom + height, normal, ShadowLines.LABEL_LIFT));
                        }
                    }
                }
                // the shade that rests on the sill (a parapet, a wall in front): a second, fainter mark, with its own label
                const lower = season.columns.filter((column: ShadowLinesModel.Column): boolean => column.below != null);
                if (lower.length > 0) {
                    const marks = lower.map((column: ShadowLinesModel.Column): number[] => at(column.below as number, column));
                    this.ribbon(marks, ShadowLinesModel.RIBBON, color, -2, normal, ShadowLines.FAINT);
                    const first = lower[Math.floor(lower.length / 2)];
                    const height = Math.max(ShadowLines.LABEL_HEIGHT, Math.min(frame.height - ShadowLines.LABEL_HEIGHT, (first.below as number) + ShadowLines.LABEL_HEIGHT));
                    this.label(name + this.texts.colon + " " + this.texts.below, color, ShadowLines.worldOf(frame, frame.left + first.x, frame.depth, frame.bottom + height, normal, ShadowLines.LABEL_LIFT));
                }
            }
            this.label(season.label, color, ShadowLines.worldOf(frame, frame.left + frame.width / 2, frame.depth, frame.bottom + labelHeight, normal, ShadowLines.LABEL_LIFT));
        }
    }

    /** Adds a ribbon along <code>points</code> (world points), <code>height</code> cm high, of <code>color</code>, its polygon offset <code>offset</code>. */
    private ribbon(points: number[][], height: number, color: number, offset: number, normal: number[], opacity: number): void {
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
            polygonOffsetUnits: offset, transparent: opacity < 1, opacity: opacity});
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
            const material = new Three.SpriteMaterial({map: label.texture, toneMapped: false, fog: false, sizeAttenuation: false});
            const sprite = new Three.Sprite(material);
            sprite.position.set(at[0], at[1], at[2]);
            sprite.scale.set(ShadowLines.LABEL_SCREEN * label.aspect, ShadowLines.LABEL_SCREEN, 1);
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
    /** The wall opening is looked for in steps of this many cm from the glass's middle, along the normal as far as the window's wall is thick, and this many cm more. */
    export const OPENING_STEP = 2;
    export const OPENING_MARGIN = 6;
    /** The work of one timer's turn, in ms: a large home's windows are computed over several turns. */
    export const CHUNK = 30;
    /** How far (cm) the horizontal rays that tell the outside look, and how many times farther one side must be than the other for the geometry to decide. */
    export const SIDE_REACH = 2000;
    /** The fan of the outward side: this many horizontal rays across +- FAN_ANGLE radians at each height, and one ray tilted TILT radians up. */
    export const FAN = 7;
    export const FAN_ANGLE = Math.PI / 3;
    export const TILT = Math.PI / 6;
    /** A hit nearer than this (cm) is not a room's wall; the horizontal rays of the outward side start this far below the glass's head. */
    export const SIDE_NEAR = 60;
    export const SIDE_BELOW_HEAD = 3;
    export const SIDE_ABOVE_SILL = 5;
    /** The opacity of the mark of the shade from below. */
    export const FAINT = 0.45;
    /** How many bands of shade in mid-glass are marked. */
    export const BANDS = 4;
    /** A label's height on the screen, as the sprite's unattenuated scale (a fraction of the distance: about 5 % of the view's height). */
    export const LABEL_SCREEN = 0.05;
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
        /** Set for a mesh that shades in truth, and only not in the view (<code>ThreeMaterials.isWithheld</code>): the hours of sun of a window count it. */
        isWithheld?: boolean;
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
        /** Whether the side was taken without a clear reason (no room, no walled-in side, a tie): the detail and the labels say so. */
        guessed: boolean;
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
        /** The glass; null for a window that has no lines (tilted). */
        frame: Frame | null;
        normalAzimuth: number;
        seasons: SeasonResult[];
        /** Whether the outside was chosen by hand ("Outside is" in the detail). */
        manual: boolean;
        /** Whether the outside is a guess (see {@link Frame.guessed}). */
        guessed: boolean;
        /** The detail lines that are not a season's: which way it faces and which side is outside, or why it has no lines. */
        notes: string[];
    }

    /** A computation in progress: the windows to do, the casters and the glass meshes of its start, the instants, what is done. */
    export interface Job {
        pieces: HomeDoorOrWindow[];
        glass: Record<string, ThreeTypes.Mesh[]>;
        casters: Caster[];
        instants: ShadowLinesModel.Instant[];
        results: WindowResult[];
        index: number;
        elapsed: number;
    }

    /** Returns the canvas colour of the sRGB <code>color</code>: "#rrggbb", or "rgba(...)" under an opacity. */
    function css(color: number, opacity: number): string {
        return opacity < 1 ? "rgba(" + (color >> 16 & 255) + ", " + (color >> 8 & 255) + ", " + (color & 255) + ", " + opacity + ")" : "#" + ("000000" + color.toString(16)).slice(-6);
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
        context.fillStyle = css(ShadowLinesModel.PLATE_COLOR, 0.88);
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.strokeStyle = css(color, 1);
        context.lineWidth = 4;
        context.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
        context.fillStyle = css(ShadowLinesModel.TEXT_COLOR, 1);
        context.textBaseline = "middle";
        context.fillText(text, LABEL_PADDING, canvas.height / 2 + 1);
        const texture = new Three.Texture(canvas);
        texture.colorSpace = Three.SRGBColorSpace;
        texture.needsUpdate = true;
        return {texture: texture, aspect: canvas.width / canvas.height};
    }

    /** Returns whether <code>group</code> is a furniture group that holds <code>piece</code>, at any depth. */
    export function contains(group: object, piece: HomeDoorOrWindow): boolean {
        return group instanceof HomeFurnitureGroup && group.getAllFurniture().indexOf(piece) >= 0;
    }

    /** Returns the wall of <code>items</code> that holds the window <code>piece</code>: the nearest whose axis passes within half its thickness (and 3 cm) of the piece's centre, on its level; null for none. */
    export function wallOf(piece: HomeDoorOrWindow, items: (object | null)[]): Wall | null {
        let found: Wall | null = null;
        let best = Infinity;
        for (const item of items) {
            if (item instanceof Wall && item.getLevel() === piece.getLevel()) {
                const dx = item.getXEnd() - item.getXStart();
                const dy = item.getYEnd() - item.getYStart();
                const along = dx * dx + dy * dy > 0 ? Math.max(0, Math.min(1, ((piece.getX() - item.getXStart()) * dx + (piece.getY() - item.getYStart()) * dy) / (dx * dx + dy * dy))) : 0;
                const distance = Math.sqrt(Math.pow(piece.getX() - (item.getXStart() + dx * along), 2) + Math.pow(piece.getY() - (item.getYStart() + dy * along), 2));
                if (distance <= item.getThickness() / 2 + 3 && distance < best) {
                    best = distance;
                    found = item;
                }
            }
        }
        return found;
    }

    /**
     * Returns <code>frame</code> cut to the part of its glass that is seen through the opening of the window's own wall (the wall that holds the piece's centre: a parapet or a wall of
     * another room in front of the window does not make the opening smaller, and a tree or a piece of furniture neither): that wall is cast against along the window's outward normal, from
     * the glass's middle outward to each of its four edges, as far as the wall is thick and a few cm more, and the last clear place is found to {@link ShadowLinesModel.TOLERANCE}. The
     * model's frame hides the wall beyond its opening, but the wall's hole can be narrower than the glass (the catalogue's window: 98 cm of 113); without the cut the glass's edges would
     * read as shaded by the wall. A frame with no wall of its own, or with no opening at its middle (a window not set in a wall), is returned as it is.
     */
    export function openingOf(frame: Frame, casters: Caster[]): Frame {
        const own = wallOf(frame.piece, casters.map((caster: Caster): object | null => caster.entry.item));
        if (own == null) {
            return frame;
        }
        const walls = casters.filter((caster: Caster): boolean => caster.entry.item === own);
        const normal = [frame.front[0] * frame.side, frame.front[1] * frame.side];
        const raycaster = new Three.Raycaster();
        raycaster.near = 0.01;
        raycaster.far = own.getThickness() + OPENING_MARGIN;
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
            bottom: frame.bottom + middle[1] - down, height: down + up, side: frame.side, guessed: frame.guessed};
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
     * Gives the materials of the casters the side that makes a ray toward the sun stop at the faces the sun's shadow camera draws. That camera looks from the sun, the rays go to it: a
     * material with no shadow side of its own is drawn by the shadow map by the opposite of its side (Three.js), which for a ray from the scene is the side it already has (its front
     * faces the scene); a shadow side that is set is drawn as it says, so a ray takes the opposite of it; a double side stays double. Returns what puts the sides back.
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
                    if (material.shadowSide != null) {
                        material.side = material.shadowSide === Three.FrontSide ? Three.BackSide : material.shadowSide === Three.BackSide ? Three.FrontSide : Three.DoubleSide;
                    }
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
