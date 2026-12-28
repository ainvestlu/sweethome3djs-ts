/*
 * ThreeMaterials.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the Three.js materials that stand for what HTMLCanvas3D.js's shader and drawGeometry did with an appearance
 * (HTMLCanvas3D.js at 841d2e0e, 1184-1360), and the listener of the appearance that kept a drawn geometry up to date (561-619).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * Makes the material of a shape's geometry from its appearance, and keeps it up to date. The materials are pooled by value: the key of a material holds every
 * value that changes the drawing (its class, colours, shininess, transparency, side, texture and its transformation, depth bias), meshes that need the same
 * share one material, and a material is never changed after it was made. A change of an appearance gives the mesh the pooled material of its new values
 * (copy on write); a material and its texture are freed when the last mesh that uses it goes. The mesh is known once {@link #bind(Mesh | LineSegments)} was called.
 * In the physical mode (the home's 3D view, the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md, section 5.2, ruling L-A) the lit materials are
 * Three.js's <code>MeshStandardMaterial</code>, with the roughness and the metalness of {@link ThreeMaterials#surface}; out of it (the model preview, the plan icons)
 * they are today's Phong and Lambert materials.
 */
class ThreeMaterials {
    private readonly textures: ThreeTextures;
    private ambientLight: number[] = [0, 0, 0];
    private ignoreShininess = false;
    private physical = false;
    private pool: Record<string, ThreeMaterials.Shared> = {};
    private entries: Record<number, ThreeMaterials.Entry> = {};
    private unbound: ThreeMaterials.Entry[] = [];
    /** The room tag of the lamp of each light slot (section 7), shared by every physical material: the uniform <code>lampRooms</code>. */
    private readonly lampRooms: {value: Float32Array} = {value: new Float32Array(0)};
    /**
     * 1 when the sun (the directional light) reaches the meshes of a room and the doors and windows, 0 when it does not (at Low in the virtual visitor's view, Low having no shadow map: ruling FW-2),
     * shared by every physical material: the uniform <code>interiorSun</code>.
     */
    private readonly interiorSun: {value: number} = {value: 1};
    private changes = 0;
    /** Gives the normal and roughness maps of a texture by its catalogue id ({@link #setRelief}), <code>null</code> for none. */
    private relief: SurfaceRelief | null = null;

    public constructor(textures: ThreeTextures) {
        this.textures = textures;
        // A shape whose image was decoding shows its texture once the image is there
        textures.setLoadListener((texture: ThreeTypes.Texture): void => {
            for (const entry of this.all()) {
                if (entry.shared.texture === texture) {
                    this.assign(entry);
                }
            }
        });
    }

    /**
     * Returns the material of <code>geometry</code> drawn with <code>appearance</code>:
     * a <code>MeshPhongMaterial</code> for lit triangles with a specular colour and a shininess, a <code>MeshLambertMaterial</code> for lit triangles without,
     * a <code>MeshBasicMaterial</code> for triangles that are not lit (an illumination below 1, or no normals) and a <code>LineBasicMaterial</code> for lines.
     * The texture of the appearance is the <code>map</code> (the colour is then white and the ambient term none), else the colour is the diffuse colour and
     * the emissive colour the material's ambient colour times the ambient light. A transparency, or a transparent image, makes it transparent with premultiplied blending.
     * The colours of the appearance and of the lights are sRGB values: the materials hold them linear (Three.js's colour management), and only a lit material of the scene is
     * tone mapped (a triangle shape with <code>toneMapping = false</code>, a polyline or a label, is not lit and shows its colour as it is, as the sky, which has no normals, and the lines do; the ground of the horizon is lit as the ground of the home is, so that they meet with no seam).
     */
    public create(appearance: Appearance3D, geometry: IndexedGeometryArray3D, depthBias = false, toneMapping = true): ThreeMaterials.Surface {
        const tags = ThreeMaterials.tagsOf([ThreeMaterials.OUTDOORS]);
        const made = this.resolve(appearance, geometry, depthBias, toneMapping, null, tags, false);
        this.unbound.push({kind: made.kind, appearance: appearance, geometry: geometry, depthBias: depthBias, toneMapping: toneMapping, shared: made.shared, mesh: null,
            tags: tags, covered: false, glow: null, casting: true, bothSides: false, shadowOnly: false});
        return made.shared.material;
    }

    /**
     * Tells that <code>mesh</code> shows the material it holds, which <code>create</code> made: from now on its visibility and its side follow the appearance.
     */
    public bind(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments): void {
        for (let i = 0; i < this.unbound.length; i++) {
            const entry = this.unbound[i];
            if (entry.shared.material === mesh.material) {
                this.unbound.splice(i, 1);
                entry.mesh = mesh;
                this.entries[mesh.id] = entry;
                this.assign(entry);
                return;
            }
        }
    }

    /**
     * Ends the use of the material of <code>mesh</code>: it is disposed and its texture released.
     */
    public release(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments): void {
        const entry = this.entries[mesh.id];
        if (entry !== undefined) {
            delete this.entries[mesh.id];
            this.unuse(entry.shared);
        }
    }

    /**
     * Updates the material of <code>mesh</code> after the property <code>propertyName</code> of its appearance changed (the names of the base's appearance listener,
     * HTMLCanvas3D.js 561-619), or after its world matrix changed (the name <code>CULL_FACE</code>: the side depends on it). A name it does not know changes nothing.
     */
    public update(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, propertyName: string): void {
        const entry = this.entryOf(mesh);
        if (entry === undefined || ThreeMaterials.PROPERTIES.indexOf(propertyName) < 0) {
            return;
        }
        this.assign(entry);
    }

    /**
     * Sets the sum of the colours of the ambient lights: the lit materials without a texture add their ambient colour times it.
     */
    public setAmbientLight(color: ArrayLike<number>): void {
        this.ambientLight = [color[0], color[1], color[2]];
        for (const entry of this.all()) {
            this.assign(entry);
        }
    }

    /**
     * Sets whether the specular colours and the shininess are ignored (the lit materials are then Lambert's).
     */
    public setIgnoreShininess(ignoreShininess: boolean): void {
        if (this.ignoreShininess !== ignoreShininess) {
            this.ignoreShininess = ignoreShininess;
            for (const entry of this.all()) {
                this.assign(entry);
            }
        }
    }

    /**
     * Sets whether the lit materials are physical ones (<code>MeshStandardMaterial</code>, section 5.2) or today's Phong and Lambert ones.
     */
    public setPhysical(physical: boolean): void {
        if (this.physical !== physical) {
            this.physical = physical;
            for (const entry of this.all()) {
                this.assign(entry);
            }
        }
    }

    /**
     * Sets what gives the relief of the surfaces (docs/superpowers/specs/2026-12-27-realistic-materials-design.md): the normal and roughness maps of a texture go to
     * the physical material of any opaque surface that shows it, once its colour map and its maps are there; <code>null</code> takes them away.
     */
    public setRelief(relief: SurfaceRelief | null): void {
        this.relief = relief;
        for (const entry of this.all()) {
            this.assign(entry);
        }
    }

    /** Gives their maps, now loaded, to the surfaces that show the texture of catalogue id <code>id</code>. */
    public updateRelief(id: string): void {
        for (const entry of this.all()) {
            if (ThreeMaterials.catalogIdOf(entry.appearance.getTextureImage()) === id) {
                this.assign(entry);
            }
        }
    }

    /** Returns the catalogue id of the texture <code>image</code> is of, <code>null</code> when it has none (no image, a canvas, a model's own texture). */
    private static catalogIdOf(image: Appearance3D.TextureImage | null | undefined): string | null {
        return image != null && "catalogId" in image && image.catalogId !== undefined ? image.catalogId : null;
    }

    /**
     * Sets the room tags of <code>mesh</code> (the lighting design, section 7: a room's number, 0 or more, <code>-1</code> outdoors, <code>-2</code> lit by every lamp;
     * a wall side has up to 4 rooms, ruling T3-R4, and only the first 4 count): the light of the sky reaches a physical material with a room's tag or <code>-2</code>
     * at the interior fill (ruling P-F6, T3-R5), and a lamp lights it when its room is one of the tags. <code>covered</code>: one of the tags is a room whose ceiling
     * shows (<code>RoomTags.Tagger#isCovered</code>), which keeps the sun off the mesh while {@link #setInteriorSun} says so (ruling FW-11). A mesh the materials do
     * not know changes nothing.
     */
    public setRoomTags(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, tags: number[], covered = false): void {
        const entry = this.entryOf(mesh);
        const kept = ThreeMaterials.tagsOf(tags);
        if (entry !== undefined && (entry.tags.join(",") !== kept.join(",") || entry.covered !== covered)) {
            entry.tags = kept;
            entry.covered = covered;
            this.assign(entry);
        }
    }

    /**
     * Gives <code>material</code>, one the caller made and keeps (a plant's, in no mesh of the scene graph), the room-tag patch of a mesh that stands outdoors and is not
     * under a ceiling: the tag {@link ThreeMaterials.OUTDOORS}, the others {@link ThreeMaterials.NO_TAG}, not covered. The sky light, the sun and the lamps then reach it as
     * they reach the ground. The program is the room-tag one, shared with the scene's meshes.
     */
    public outdoor(material: ThreeTypes.MeshStandardMaterial): ThreeTypes.MeshStandardMaterial {
        return this.withRoomTag(material, ThreeMaterials.tagsOf([ThreeMaterials.OUTDOORS]), false);
    }

    /** Returns the first 4 of <code>tags</code>, the rest {@link ThreeMaterials.NO_TAG}: the values of the uniform <code>roomTags</code>. */
    private static tagsOf(tags: number[]): number[] {
        const kept: number[] = [];
        for (let i = 0; i < 4; i++) {
            kept.push(i < tags.length ? tags[i] : ThreeMaterials.NO_TAG);
        }
        return kept;
    }

    /**
     * Sets the room tags of the lamps of the light slots, in the order of Three.js's point lights (the lighting's slots: the shadow casting ones first, as Three.js sorts
     * them): a lamp lights the physical materials of its own tag and those of {@link RoomTags.ALL} only (section 7). The array is the uniform's: changed in place by the
     * caller, it is read at each frame.
     */
    public setLampRooms(tags: Float32Array): void {
        this.lampRooms.value = tags;
    }

    /**
     * Sets whether the sun lights the physical materials of a covered room ({@link #setRoomTags}: a room whose ceiling shows) and those of {@link RoomTags.ALL} (doors
     * and windows): true while the sun casts shadows (Medium and High) and in the aerial view, which draws no ceiling; false at Low in the virtual visitor's view, Low
     * having no shadow map, so that the sun does not shine through the walls (ruling FW-2 of the lighting plan's final review, amending section 8, narrowed by FW-11 to
     * the covered rooms): those surfaces keep the interior fill and the lamps, the outdoor ones and those of a room with its ceiling hidden the sun.
     */
    public setInteriorSun(on: boolean): void {
        this.interiorSun.value = on ? 1 : 0;
    }

    /**
     * Sets whether <code>mesh</code> may cast shadows (the pre-review fix (a): a ceiling in the aerial view does not); it casts when its material lets it too. A mesh
     * the materials do not know changes nothing.
     */
    public setCasting(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, casting: boolean): void {
        const entry = this.entryOf(mesh);
        if (entry !== undefined && entry.casting !== casting) {
            entry.casting = casting;
            this.assign(entry);
        }
    }

    /** Returns whether <code>mesh</code> would cast a shadow had {@link #setCasting} not stopped it. */
    public isWithheld(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments): boolean {
        const entry = this.entryOf(mesh);
        return entry !== undefined && !entry.casting && ThreeMaterials.canCast(entry, mesh);
    }

    /** An opaque mesh casts, a cutout too; the ground (drawn with a depth bias), a glowing bulb and a line do not. */
    private static canCast(entry: ThreeMaterials.Entry, mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments): boolean {
        return mesh instanceof Three.Mesh && !entry.shared.material.transparent && !entry.depthBias && entry.glow == null;
    }

    /**
     * Sets whether <code>mesh</code> is drawn for the shadow maps only: it belongs to a level the view hides (above the selected level), which still shades the
     * levels under it, the sun not caring which level the editor shows. Its material writes no colour and no depth. A mesh the materials do not know changes nothing.
     */
    public setShadowOnly(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, shadowOnly: boolean): void {
        const entry = this.entryOf(mesh);
        if (entry !== undefined && entry.shadowOnly !== shadowOnly) {
            entry.shadowOnly = shadowOnly;
            this.assign(entry);
        }
    }

    /**
     * Sets whether <code>mesh</code> casts from both sides (a piece of furniture, the lighting plan, ruling T5-C; a room off the ground): its physical material then draws both into the shadow maps
     * (<code>shadowSide</code> <code>DoubleSide</code>), so that open geometry, a one-sided leaf or a plane, casts its shadow; the side it is drawn with does not change.
     * Walls, rooms on the ground and the ground keep Three.js's default (the back faces only). A mesh the materials do not know changes nothing.
     */
    public setBothSidesCast(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, bothSides: boolean): void {
        const entry = this.entryOf(mesh);
        if (entry !== undefined && entry.bothSides !== bothSides) {
            entry.bothSides = bothSides;
            this.assign(entry);
        }
    }

    /**
     * Makes the physical material of <code>mesh</code> glow (section 6: the bulb of a lamp): its emissive colour <code>glow.color</code> (linear) at the intensity
     * <code>glow.intensity</code>; <code>null</code> takes the glow away. A glowing mesh casts no shadow. A mesh the materials do not know changes nothing.
     */
    public setGlow(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, glow: ThreeMaterials.Glow | null): void {
        const entry = this.entryOf(mesh);
        if (entry !== undefined && ThreeMaterials.glowKey(entry.glow) !== ThreeMaterials.glowKey(glow)) {
            entry.glow = glow != null ? {color: glow.color.slice(0, 3), intensity: glow.intensity} : null;
            this.assign(entry);
        }
    }

    /**
     * Returns the number of times a mesh got another material, was shown or hidden, or cast or received shadows differently: the shadow maps of the lighting are drawn again
     * when it changed.
     */
    public getChanges(): number {
        return this.changes;
    }

    private static glowKey(glow: ThreeMaterials.Glow | null): string {
        return glow != null ? glow.color.join(",") + "*" + glow.intensity : "";
    }

    /**
     * Returns the roughness and the metalness of the physical material of <code>appearance</code>, from the first rule of the lighting design's table that matches
     * (section 5.2): a transparency above 0 is glass (0.05, 0); a name with a word of glass (0.05, 0), of metal (0.3, 0.85) or of lacquer (0.3, 0); metal by its numbers
     * (an average specular of 0.6 or more, an average diffuse below 0.5 and a shininess of 60 or more: 0.3, 0.85); lacquer by its numbers (a shininess of 100 or more and
     * an average specular of 0.4 or more: 0.35, 0); anything else (fabric, paint, wood, plaster) 0.85, 0. <code>ignoreShininess</code> keeps the transparency and the
     * name rules only. A name matches by whole words (ruling P-F19): the name is split on what is not a letter, in lower case with its accents taken off, and a word
     * must be one of a rule's words, or begin with one of its prefixes (metal, chrom, alumin, polish), so that "Environment" is not iron nor "plaque" lacquer.
     */
    public static surface(appearance: Appearance3D, ignoreShininess: boolean): ThreeMaterials.SurfaceValues {
        const transparency = appearance.getTransparency();
        if (transparency != null && transparency > 0) {
            return ThreeMaterials.GLASS;
        }
        const name = appearance.getName();
        const words = name !== undefined
            ? name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z]+/)
            : [];
        for (const rule of ThreeMaterials.NAME_RULES) {
            for (const word of words) {
                if (rule.words.indexOf(word) >= 0 || rule.prefixes.some((prefix: string): boolean => word.indexOf(prefix) === 0)) {
                    return rule.surface;
                }
            }
        }
        if (!ignoreShininess) {
            const specular = ThreeMaterials.average(appearance.getSpecularColor(), 0);
            const diffuse = ThreeMaterials.average(appearance.getDiffuseColor(), 1);
            const shininess = appearance.getShininess();
            const shine = shininess !== undefined ? shininess : 0;
            if (specular >= 0.6 && diffuse < 0.5 && shine >= 60) {
                return ThreeMaterials.METAL;
            } else if (shine >= 100 && specular >= 0.4) {
                return {roughness: 0.35, metalness: 0};
            }
        }
        return {roughness: ThreeMaterials.PLAIN_ROUGHNESS, metalness: 0};
    }

    /** Returns the average of the three parts of <code>color</code>, or <code>missing</code> when it is not set (no diffuse colour is white, no specular colour none). */
    private static average(color: ArrayLike<number> | undefined, missing: number): number {
        return color !== undefined ? (color[0] + color[1] + color[2]) / 3 : missing;
    }

    /** The roughness of a surface no rule of section 5.2 matches. */
    private static readonly PLAIN_ROUGHNESS = 0.85;
    private static readonly GLASS: ThreeMaterials.SurfaceValues = {roughness: 0.05, metalness: 0};
    private static readonly METAL: ThreeMaterials.SurfaceValues = {roughness: 0.3, metalness: 0.85};

    /** The name rules of section 5.2, in their order: the words a name may hold, and the prefixes a word may begin with. */
    private static readonly NAME_RULES: {words: string[]; prefixes: string[]; surface: ThreeMaterials.SurfaceValues}[] = [
        {words: ["glass", "verre", "vidrio", "mirror", "espejo", "miroir"], prefixes: [], surface: ThreeMaterials.GLASS},
        {words: ["chrome", "steel", "inox", "acier", "acero", "alu", "gold", "silver", "brass", "copper", "iron"], prefixes: ["metal", "chrom", "alumin"],
            surface: ThreeMaterials.METAL},
        {words: ["varnish", "lacquer", "laque", "barniz", "gloss", "polished", "ceramic", "porcelain"], prefixes: ["polish"], surface: {roughness: 0.3, metalness: 0}}
    ];

    /**
     * Returns how <code>mesh</code> is drawn now (its side, and what its geometry must hold: see {@link ThreeMaterials#orientation}).
     */
    public orientationOf(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments): ThreeMaterials.Orientation {
        const entry = this.entryOf(mesh);
        if (entry === undefined || mesh instanceof Three.LineSegments) {
            // A line is not culled, and its normal is the shader's constant one, whichever the flip
            return {side: Three.FrontSide, negated: false, doubled: false};
        }
        return ThreeMaterials.orientation(entry.appearance.getCullFace(), entry.appearance.isBackFaceNormalFlip(),
            ThreeMaterials.isLitKind(entry.kind), mesh.matrixWorld.determinant() < 0);
    }

    /**
     * Returns the side of a mesh, and the normals of its geometry, that draw what HTMLCanvas3D.js drew (drawGeometry, 1186-1209, and its shader, 91-103).
     * The base culled by the winding of the triangles on the screen, which a mirror (a world matrix of a negative determinant) reverses, and Three.js turns its own
     * front face with the determinant, so the side is the other one for a mirrored mesh. The base lit a triangle with its normal as it is (the opposite when
     * <code>backFaceNormalFlip</code>) whichever face was drawn, and Three.js reverses the normal of the faces drawn with <code>BackSide</code>:
     * <code>negated</code> says that the normals of the geometry are given with the opposite sign. A lit shape drawn on both faces is a geometry with each triangle
     * twice (<code>doubled</code>: the second time reversed), seen from the front by Three.js whichever the side, since <code>DoubleSide</code>
     * would reverse the normal of its back faces.
     */
    public static orientation(cullFace: number | undefined, backFaceNormalFlip: boolean, lit: boolean, mirrored: boolean): ThreeMaterials.Orientation {
        const cull = cullFace === undefined ? Appearance3D.CULL_BACK : cullFace;
        if (cull === Appearance3D.CULL_NONE) {
            return lit
                ? {side: Three.FrontSide, negated: backFaceNormalFlip, doubled: true}
                : {side: Three.DoubleSide, negated: false, doubled: false};
        }
        const front = (cull === Appearance3D.CULL_BACK) !== mirrored;
        // The lit normal is the geometry's sign times -1 for BackSide: it must be -1 with the flip, else 1
        return {side: front ? Three.FrontSide : Three.BackSide, negated: lit && (front ? backFaceNormalFlip : !backFaceNormalFlip), doubled: false};
    }

    /**
     * Returns <code>true</code> if <code>mesh</code> is drawn with lights (a lit line then needs the normal attribute that the base's shader gave it).
     */
    public isLit(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments): boolean {
        const entry = this.entryOf(mesh);
        return entry !== undefined && ThreeMaterials.isLitKind(entry.kind);
    }

    /** Returns <code>true</code> for the classes of the lit materials. */
    private static isLitKind(kind: ThreeMaterials.Kind): boolean {
        return kind === "phong" || kind === "lambert" || kind === "standard";
    }

    /**
     * Returns the shininess of Three.js's Blinn-Phong highlight that has the width of the base's Phong highlight of shininess <code>shininess</code>
     * (HTMLCanvas3D.js shader 144-146: <code>pow(max(dot(reflect(-L, N), E), 0), shininess)</code>). The reflection direction turns twice as fast as the half vector
     * (the angle between R and E is twice the one between N and H), so the Blinn lobe <code>cos(b) ^ n</code> equals the Phong lobe <code>cos(2 b) ^ s</code> for a narrow
     * highlight when <code>n = 4 s</code>.
     */
    public static shininessOf(shininess: number): number {
        return 4 * shininess;
    }

    /**
     * Returns the specular colour of Three.js's material that gives its highlight the peak of the base's, for a part <code>specular</code> of the appearance's
     * colour: Three.js's Blinn-Phong peak, with the Fresnel term taken out (<code>withoutFresnel</code>), is <code>(n / 2 + 1) / 4 * f0</code> times the light's colour
     * (<code>RE_Direct_BlinnPhong</code>, <code>D_BlinnPhong</code>, <code>G_BlinnPhong_Implicit</code>, the light's intensity being PI), the base's is <code>specular</code>
     * (no factor), and with <code>n = 4 s</code> that is <code>f0 = specular * 4 / (2 s + 1)</code>. What stays different: Three.js's highlight has the N.L factor, and
     * Blinn's lobe (the angle between the normal and the half vector) instead of Phong's (the reflection) (the report of fix round 1).
     */
    public static specularOf(specular: number, shininess: number): number {
        return specular * 4 / (2 * shininess + 1);
    }

    private entryOf(mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments): ThreeMaterials.Entry | undefined {
        return this.entries[mesh.id];
    }

    private all(): ThreeMaterials.Entry[] {
        return this.unbound.concat(Object.keys(this.entries).map((id: string): ThreeMaterials.Entry => this.entries[Number(id)]));
    }

    /** Ends one use of a pooled material: the last one frees it and its texture. */
    private unuse(shared: ThreeMaterials.Shared): void {
        if (--shared.uses === 0) {
            delete this.pool[shared.key];
            shared.material.dispose();
            if (shared.texture != null) {
                this.textures.release(shared.texture);
            }
            for (const map of shared.relief) {
                this.textures.release(map);
            }
        }
    }

    private kindOf(appearance: Appearance3D, geometry: IndexedGeometryArray3D, shadable: boolean): ThreeMaterials.Kind {
        const illumination = appearance.getIllumination();
        const unlit = illumination != null && illumination < 1;
        if (geometry instanceof IndexedTriangleArray3D) {
            // a shape its branch draws as the user chose it (a polyline, a label) is not lit either: its colour reaches the screen as it is
            if (unlit || !shadable || geometry.normals === undefined || geometry.normalIndices === undefined
                || geometry.normals.length === 0 || geometry.normalIndices.length !== geometry.vertexIndices.length) {
                return "basic";
            }
        } else if (unlit) {
            return "line";
        }
        // A line is lit as the base lit it (HTMLCanvas3D.js 778-780: its normalBuffer is undefined, which is not null), with the normal (1, 1, 1) of the shader (91-103)
        if (this.physical) {
            return "standard";
        }
        const specular = appearance.getSpecularColor();
        return !this.ignoreShininess && specular !== undefined && appearance.getShininess() !== undefined
            && specular[0] > 0 && specular[1] > 0 && specular[2] > 0
            ? "phong"
            : "lambert";
    }

    /**
     * Gives <code>material</code> Three.js's Blinn-Phong highlight without its Fresnel term: the base's highlight is the specular colour times the lobe, with no
     * Schlick factor (which adds a white term growing with the angle between the view and the half vector: the first Task 4 pictures had white streaks where the
     * base had tan highlights). The one line <code>vec3 F = F_Schlick( specularColor, 1.0, dotVH );</code> of the <code>bsdfs</code> chunk becomes
     * <code>vec3 F = specularColor;</code>; a Three.js whose chunk has no such line, or two, stops here instead of drawing white highlights.
     */
    private static withoutFresnel<M extends ThreeTypes.MeshPhongMaterial>(material: M): M {
        material.onBeforeCompile = (shader: {fragmentShader: string}): void => {
            const parts = Three.ShaderChunk.bsdfs.split(ThreeMaterials.FRESNEL_LINE);
            if (parts.length !== 2) {
                throw new Error("Three.js's bsdfs chunk has not the one line the Phong highlight is patched at: " + ThreeMaterials.FRESNEL_LINE);
            }
            if (shader.fragmentShader.indexOf("#include <bsdfs>") < 0) {
                throw new Error("The Phong shader has no #include <bsdfs> to patch");
            }
            shader.fragmentShader = shader.fragmentShader.split("#include <bsdfs>").join(parts.join("vec3 F = specularColor;"));
        };
        material.customProgramCacheKey = (): string => "phong-without-fresnel";
        return material;
    }

    private static readonly FRESNEL_LINE = "vec3 F = F_Schlick( specularColor, 1.0, dotVH );";

    /**
     * Gives a physical material its room tags (the uniform <code>roomTags</code>, a vec4: up to 4 tags, the rest {@link ThreeMaterials.NO_TAG}), the interior fill
     * (ruling P-F6) and the lamps of its rooms (section 7):
     * - after the chunk that gathers the light of the environment map (<code>lights_fragment_maps</code>), its irradiance and its radiance are made grey of their own
     *   luminance (Rec. 709: the light of the sky bounced indoors is neutral, not the sky's blue; the pre-review fix (c) of the lighting plan's Task 3) and scaled by
     *   <code>SkyModel.INTERIOR_FILL</code> when a tag is a room's (0 or more) or the first is -2 (a door or window, ruling T3-R5), and left as they are outdoors (-1).
     *   Three.js gives every material of this class the environment's intensity of the scene (<code>scene.environmentIntensity</code>, WebGLRenderer.js 2747-2750),
     *   so the fill is applied in the shader;
     * - in the loop over the point lights (<code>lights_fragment_begin</code>), after <code>getPointLightInfo</code>, the light of slot i is kept only when the slot's
     *   room (the shared uniform <code>lampRooms</code>, {@link #setLampRooms}) is one of the tags (ruling T3-R4), or the first tag is -2;
     * - in the loop over the directional lights (the sun or the moon), after <code>getDirectionalLightInfo</code>, the light is kept for a covered mesh (the uniform
     *   <code>roomCovered</code>, 1 when <code>covered</code>: under a shown ceiling, ruling FW-11) or -2 only while the shared uniform <code>interiorSun</code> is 1
     *   ({@link #setInteriorSun}, ruling FW-2: none at Low in the visitor's view); any other mesh (outdoors, a room with its ceiling hidden) always. No brace in either
     *   line.
     * Every tag has the same program (the tags are uniforms); a Three.js whose shader lacks the chunks, or whose loop has not the one line, stops here.
     */
    private withRoomTag(material: ThreeTypes.MeshStandardMaterial, tags: number[], covered: boolean): ThreeTypes.MeshStandardMaterial {
        const roomTags = {value: new Float32Array(tags)};
        const roomCovered = {value: covered ? 1 : 0};
        const lampRooms = this.lampRooms;
        const interiorSun = this.interiorSun;
        material.onBeforeCompile = (shader: ThreeMaterials.ShaderSource): void => {
            for (const chunk of [ThreeMaterials.COMMON_CHUNK, ThreeMaterials.MAPS_CHUNK, ThreeMaterials.LIGHTS_CHUNK]) {
                if (shader.fragmentShader.indexOf(chunk) < 0) {
                    throw new Error("The physical shader has no " + chunk + " to patch");
                }
            }
            const chunk = Three.ShaderChunk.lights_fragment_begin;
            for (const line of [ThreeMaterials.POINT_LIGHT_LINE, ThreeMaterials.DIRECTIONAL_LIGHT_LINE]) {
                if (chunk.split(line).length !== 2) {
                    throw new Error("Three.js's lights_fragment_begin chunk has not the one line the lights are patched at: " + line);
                }
            }
            const loops = chunk.split(ThreeMaterials.POINT_LIGHT_LINE).join(ThreeMaterials.POINT_LIGHT_LINE + "\n\t\t" + ThreeMaterials.LAMP_ROOM_LINE)
                .split(ThreeMaterials.DIRECTIONAL_LIGHT_LINE).join(ThreeMaterials.DIRECTIONAL_LIGHT_LINE + "\n\t\t" + ThreeMaterials.INTERIOR_SUN_LINE);
            shader.uniforms.roomTags = roomTags;
            shader.uniforms.lampRooms = lampRooms;
            shader.uniforms.interiorSun = interiorSun;
            shader.uniforms.roomCovered = roomCovered;
            shader.fragmentShader = shader.fragmentShader
                .split(ThreeMaterials.COMMON_CHUNK).join(ThreeMaterials.COMMON_CHUNK
                    + "\nuniform vec4 roomTags;\nuniform float interiorSun;\nuniform float roomCovered;\n#if NUM_POINT_LIGHTS > 0\nuniform float lampRooms[ NUM_POINT_LIGHTS ];\n#endif")
                .split(ThreeMaterials.MAPS_CHUNK).join(ThreeMaterials.MAPS_CHUNK
                    + ThreeMaterials.INTERIOR_FILL_LINES)
                .split(ThreeMaterials.LIGHTS_CHUNK).join(loops);
        };
        material.customProgramCacheKey = (): string => "standard-room-tag";
        return material;
    }

    private static readonly COMMON_CHUNK = "#include <common>";
    private static readonly MAPS_CHUNK = "#include <lights_fragment_maps>";
    private static readonly LIGHTS_CHUNK = "#include <lights_fragment_begin>";
    private static readonly POINT_LIGHT_LINE = "getPointLightInfo( pointLight, geometryPosition, directLight );";
    /**
     * The interior fill (ruling P-F6), neutral (the pre-review fix (c)): the light of the sky on a mesh of a room (a tag of 0 or more) or a door or window (-2, ruling
     * T3-R5), grey of its luminance, at {@link SkyModel.INTERIOR_FILL}.
     */
    private static readonly INTERIOR_FILL_LINES = "\nif ( roomTags.x == -2.0 || any( greaterThan( roomTags, vec4( -0.5 ) ) ) ) {\n\tconst vec3 luma = vec3( 0.2126, 0.7152, 0.0722 );\n"
        + "\tiblIrradiance = vec3( dot( iblIrradiance, luma ) * " + SkyModel.INTERIOR_FILL.toFixed(3) + " );\n"
        + "\tradiance = vec3( dot( radiance, luma ) * " + SkyModel.INTERIOR_FILL.toFixed(3) + " );\n}";
    /** The line after it: the light of a slot reaches the meshes one of whose tags is its room, and the doors and windows (-2), and that of a slot with shadows (-3) every mesh; no brace (Three.js's unroll). */
    private static readonly LAMP_ROOM_LINE = "directLight.color *= float( roomTags.x == -2.0 || lampRooms[ i ] == -3.0 || any( lessThan( abs( roomTags - lampRooms[ i ] ), vec4( 0.5 ) ) ) );";
    private static readonly DIRECTIONAL_LIGHT_LINE = "getDirectionalLightInfo( directionalLight, directLight );";
    /**
     * The line after it: the sun (or the moon) reaches the meshes under a shown ceiling (<code>roomCovered</code>, ruling FW-11) and the doors and windows only while
     * <code>interiorSun</code> is 1 (ruling FW-2), the others (outdoors, a room with its ceiling hidden) always; no brace (Three.js's unroll).
     */
    private static readonly INTERIOR_SUN_LINE = "directLight.color *= float( interiorSun > 0.5 || !( roomTags.x == -2.0 || roomCovered > 0.5 ) );";

    private instantiate(kind: ThreeMaterials.Kind, tags: number[], covered: boolean): ThreeMaterials.Surface {
        switch (kind) {
            case "standard":
                return this.withRoomTag(new Three.MeshStandardMaterial(), tags, covered);
            case "phong":
                return ThreeMaterials.withoutFresnel(new Three.MeshPhongMaterial());
            case "lambert":
                return new Three.MeshLambertMaterial();
            case "basic":
                return new Three.MeshBasicMaterial();
            default:
                return new Three.LineBasicMaterial();
        }
    }

    /** Gives the entry the pooled material of the values its appearance, its mesh and the ambient light have now. */
    private assign(entry: ThreeMaterials.Entry): void {
        const mesh = entry.mesh;
        const made = this.resolve(entry.appearance, entry.geometry, entry.depthBias, entry.toneMapping, mesh, entry.tags, entry.covered, entry.glow, entry.bothSides, entry.shadowOnly);
        entry.kind = made.kind;
        if (mesh != null) {
            // the shadows (section 8): an opaque mesh casts and receives them, a cutout too, a transparent one neither; the ground (the mesh drawn with a depth bias) and a
            // glowing bulb do not cast; a line neither casts nor receives
            const material = made.shared.material;
            const opaque = !material.transparent && mesh instanceof Three.Mesh;
            const visible = entry.appearance.isVisible();
            const castShadow = opaque && !entry.depthBias && entry.glow == null && entry.casting;
            // glass receives the shadows too (a shaded window looks shaded); it casts none, so the sun goes through it; a mesh the view hides receives none
            const receiveShadow = mesh instanceof Three.Mesh && !entry.shadowOnly;
            if (mesh.visible !== visible || mesh.castShadow !== castShadow || mesh.receiveShadow !== receiveShadow || made.shared !== entry.shared) {
                this.changes++;
            }
            mesh.visible = visible;
            mesh.castShadow = castShadow;
            mesh.receiveShadow = receiveShadow;
        }
        if (made.shared === entry.shared) {
            made.shared.uses--;
            return;
        }
        const old = entry.shared;
        entry.shared = made.shared;
        if (mesh != null) {
            mesh.material = made.shared.material;
        }
        this.unuse(old);
    }

    /**
     * Returns the pooled material of the values an appearance, a geometry and a mesh (none yet: the front side) have now, making it if no mesh needs it yet, and
     * counts one more use of it. The base drew the texture only once its image was bound, and the diffuse colour before (HTMLCanvas3D.js 1266-1269, 1320-1322),
     * but it never gave the ambient term to a geometry that has a texture (1217-1222).
     */
    private resolve(appearance: Appearance3D, geometry: IndexedGeometryArray3D, depthBias: boolean, toneMapping: boolean, mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments | null,
            tags: number[], covered: boolean, glow: ThreeMaterials.Glow | null = null, bothSides = false, shadowOnly = false): {kind: ThreeMaterials.Kind; shared: ThreeMaterials.Shared} {
        const kind = this.kindOf(appearance, geometry, toneMapping);
        const image = appearance.getTextureImage();
        const texture = image != null ? this.textures.acquire(image, appearance.getTextureTransform()) : null;
        const shown = texture != null && this.textures.isReady(texture) ? texture : null;
        const diffuse = appearance.getDiffuseColor();
        const color = shown != null || diffuse === undefined ? [1, 1, 1] : [diffuse[0], diffuse[1], diffuse[2]];
        const ambient = appearance.getAmbientColor();
        const lit = ThreeMaterials.isLitKind(kind);
        // the colours the ambient term is the product of (the material's ambient colour and the ambient light), none for an unlit or a textured material
        const emissive = lit && texture == null && ambient !== undefined
            ? [ambient[0], ambient[1], ambient[2], this.ambientLight[0], this.ambientLight[1], this.ambientLight[2]]
            : [0, 0, 0, 0, 0, 0];
        const specular = appearance.getSpecularColor();
        const shininess = appearance.getShininess();
        // the specular colour (sRGB) and the shininess the highlight is made from
        const highlight = kind === "phong" && shininess !== undefined && specular !== undefined
            ? [specular[0], specular[1], specular[2], shininess]
            : [0, 0, 0, 0];
        const transparency = appearance.getTransparency();
        const alpha = transparency != null ? 1 - transparency : 1;
        // a physical material whose texture has a binary alpha is a cutout (section 5.2, ruling L-R): tested for the alpha, not blended
        const cutout = kind === "standard" && alpha === 1 && shown != null && this.textures.isCutout(shown);
        const transparent = !cutout && (alpha !== 1 || (image != null && "transparent" in image && image.transparent === true));
        // the roughness, the metalness and the room tag of a physical material
        const physical = kind === "standard" ? ThreeMaterials.surface(appearance, this.ignoreShininess) : null;
        // the normal and roughness maps of the texture, on an opaque physical material once its colour map is there, with the colour map's transformation
        const catalogId = physical != null && shown != null && alpha === 1 ? ThreeMaterials.catalogIdOf(image) : null;
        const maps = catalogId != null && this.relief != null ? this.relief.mapsOf(catalogId) : null;
        const relief = maps != null
            ? [this.textures.acquire(maps.normal, appearance.getTextureTransform(), true), this.textures.acquire(maps.roughness, appearance.getTextureTransform(), true)]
            : [];
        // the side of the class the mesh gets now, not of the one it had (orientationOf reads the entry's kind, which is set after this)
        const side = mesh != null && !(mesh instanceof Three.LineSegments)
            ? ThreeMaterials.orientation(appearance.getCullFace(), appearance.isBackFaceNormalFlip(), lit, mesh.matrixWorld.determinant() < 0).side
            : Three.FrontSide;
        // only a lit triangle is tone mapped (a shape that is not to be is unlit, kindOf): a line shows its colour as it is (the base lit it with a constant normal), and so does
        // the sky (it has no normals); in the physical mode a lit line is tone mapped as the triangles are, since it is lit by the same lights at the same exposure
        const toneMapped = lit && (geometry instanceof IndexedTriangleArray3D || (this.physical && toneMapping));
        const key = [kind, color, emissive, highlight, alpha, transparent, side, shown != null ? shown.id : texture != null ? "-" + texture.id : "", depthBias, toneMapped,
            physical != null ? [physical.roughness, physical.metalness, cutout, tags.join(","), covered, ThreeMaterials.glowKey(glow),
                relief.map((map: ThreeTypes.Texture): number => map.id).join(","), bothSides] : "physical:false", shadowOnly].join("|");
        let shared = this.pool[key];
        if (shared === undefined) {
            const material = this.instantiate(kind, tags, covered);
            material.color.setRGB(color[0], color[1], color[2], Three.SRGBColorSpace);
            if (material instanceof Three.MeshPhongMaterial || material instanceof Three.MeshLambertMaterial || material instanceof Three.MeshStandardMaterial) {
                // the ambient light is a light of the model: its colour is converted, as the material's, before they are multiplied
                material.emissive.setRGB(emissive[0], emissive[1], emissive[2], Three.SRGBColorSpace).multiply(
                    new Three.Color().setRGB(emissive[3], emissive[4], emissive[5], Three.SRGBColorSpace));
            }
            if (material instanceof Three.MeshPhongMaterial) {
                // the specular colour converted, then the factor that gives the highlight the base's peak (specularOf is linear in the colour)
                material.specular.setRGB(highlight[0], highlight[1], highlight[2], Three.SRGBColorSpace).multiplyScalar(ThreeMaterials.specularOf(1, highlight[3]));
                material.shininess = ThreeMaterials.shininessOf(highlight[3]);
            }
            if (material instanceof Three.MeshStandardMaterial && physical != null) {
                material.roughness = physical.roughness;
                material.metalness = physical.metalness;
                material.alphaTest = cutout ? ThreeMaterials.CUTOUT_ALPHA_TEST : 0;
                // a mesh that casts from both sides (ruling T5-C): Three.js draws only the back faces of a one-sided material into the shadow maps
                material.shadowSide = bothSides ? Three.DoubleSide : null;
                if (relief.length > 0) {
                    // the roughness map gives the roughness (Three.js multiplies the two), less on a surface shinier than a plain one
                    material.normalMap = relief[0];
                    material.roughnessMap = relief[1];
                    material.roughness = physical.roughness / ThreeMaterials.PLAIN_ROUGHNESS;
                }
                if (glow != null) {
                    material.emissive.setRGB(glow.color[0], glow.color[1], glow.color[2]);
                    material.emissiveIntensity = glow.intensity;
                }
            }
            material.toneMapped = toneMapped;
            // the haze is on what is lit (section 5.1): not on the sky, nor on what is shown as the user chose it
            material.fog = lit;
            material.map = shown;
            material.transparent = transparent;
            material.premultipliedAlpha = transparent;
            material.opacity = alpha;
            // A geometry that is completely transparent is not drawn
            material.visible = alpha > 0;
            material.side = side;
            if (shadowOnly) {
                // a mesh of a level the view hides: it writes neither colour nor depth in the picture, and casts its shadow all the same
                material.colorWrite = false;
                material.depthWrite = false;
            }
            if (depthBias) {
                material.polygonOffset = true;
                material.polygonOffsetFactor = ThreeMaterials.DEPTH_BIAS_FACTOR;
                material.polygonOffsetUnits = ThreeMaterials.DEPTH_BIAS_UNITS;
            }
            shared = {key: key, material: material, texture: texture, relief: relief, uses: 0};
            this.pool[key] = shared;
        } else {
            // The pooled material already holds the texture and the maps
            if (texture != null) {
                this.textures.release(texture);
            }
            for (const map of relief) {
                this.textures.release(map);
            }
        }
        shared.uses++;
        return {kind: kind, shared: shared};
    }
}

namespace ThreeMaterials {
    /** The names of the properties of an appearance that change a material (the cases of HTMLCanvas3D.js 561-619; the generation of texture coordinates is a geometry's). */
    export const PROPERTIES: string[] = ["AMBIENT_COLOR", "DIFFUSE_COLOR", "SPECULAR_COLOR", "SHININESS", "TRANSPARENCY", "ILLUMINATION", "TEXTURE_IMAGE",
        "TEXTURE_COORDINATES_GENERATION", "TEXTURE_TRANSFORM", "VISIBLE", "CULL_FACE", "BACK_FACE_NORMAL_FLIP"];

    /** The materials this class makes. */
    export type Surface = ThreeTypes.MeshPhongMaterial | ThreeTypes.MeshLambertMaterial | ThreeTypes.MeshStandardMaterial | ThreeTypes.MeshBasicMaterial
        | ThreeTypes.LineBasicMaterial;

    /** The class a material has: Phong's, Lambert's, the physical one's, the basic mesh's (not lit) or the line's. */
    export type Kind = "phong" | "lambert" | "standard" | "basic" | "line";

    /** The roughness and the metalness of a physical material. */
    export interface SurfaceValues {
        roughness: number;
        metalness: number;
    }

    /** What Three.js gives <code>onBeforeCompile</code>: the uniforms of the material's program and its fragment shader, before its chunks are included. */
    export interface ShaderSource {
        uniforms: Record<string, {value: unknown}>;
        fragmentShader: string;
    }

    /** The room tag of a mesh that is in no room (the lighting design, section 7). */
    export const OUTDOORS = -1;
    /** The value of an unused place of the uniform <code>roomTags</code> (a mesh with fewer than 4 tags): no lamp's room, neither outdoors nor "all". */
    export const NO_TAG = -3;

    /** The glow of a lamp's bulb: an emissive colour (linear) and its intensity (section 6). */
    export interface Glow {
        color: number[];
        intensity: number;
    }

    /** The alpha under which a cutout's texel is not drawn. */
    export const CUTOUT_ALPHA_TEST = 0.5;

    /** How a mesh is drawn: its material's side, whether the normals of its geometry are given with the opposite sign, whether it holds each triangle twice. */
    export interface Orientation {
        side: ThreeTypes.Side;
        negated: boolean;
        doubled: boolean;
    }

    /**
     * The depth bias of a surface drawn at the bottom of the home (the ground), in the picture: a factor and a unit of 1, which keeps it behind the floors where the
     * depth buffer cannot tell them apart (the base's 16-bit depth let bands of ground cover the floors of a large home seen from afar). It changed seven of the
     * pictures recorded from the base, re-recorded under defect 848 (Task 5, step 1, fix round 1); more would move the seams where the ground and the walls meet.
     * The picks use <code>PICK_BIAS_FACTOR</code> and <code>PICK_BIAS_UNITS</code>, which no picture shows (defect 848).
     */
    export const DEPTH_BIAS_FACTOR = 1;
    export const DEPTH_BIAS_UNITS = 1;
    export const PICK_BIAS_FACTOR = 2;
    export const PICK_BIAS_UNITS = 4;

    /** A pooled material: the values it was made for (its key), its texture, the natural ground's maps it holds, and how many meshes show it. */
    export interface Shared {
        key: string;
        material: Surface;
        texture: ThreeTypes.Texture | null;
        relief: ThreeTypes.Texture[];
        uses: number;
    }

    /** What is known of a mesh's drawing: the appearance and the geometry it stands for, whether it is the ground's, its pooled material, the mesh and its room tag. */
    export interface Entry {
        kind: Kind;
        appearance: Appearance3D;
        geometry: IndexedGeometryArray3D;
        depthBias: boolean;
        toneMapping: boolean;
        shared: Shared;
        mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments | null;
        /** The 4 room tags of the mesh (section 7, ruling T3-R4), <code>OUTDOORS</code> and <code>NO_TAG</code> until they are set. */
        tags: number[];
        /** Whether one of the tags is a room whose ceiling shows (ruling FW-11), false until the tags are set. */
        covered: boolean;
        /** The glow of the mesh (section 6), <code>null</code> for none. */
        glow: Glow | null;
        /** Whether the mesh may cast shadows ({@link ThreeMaterials#setCasting}). */
        casting: boolean;
        /** Whether the mesh casts from both sides ({@link ThreeMaterials#setBothSidesCast}). */
        bothSides: boolean;
        /** Whether the mesh is drawn for the shadow maps only ({@link ThreeMaterials#setShadowOnly}). */
        shadowOnly: boolean;
    }
}
